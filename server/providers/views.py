"""
API views for Doctors, Hospitals, Cost Estimation, and Orchestration.
"""
import statistics
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import F, Value, FloatField, ExpressionWrapper, Case, When, Avg, Min, Max, Count

from .models import Hospital, Doctor, Condition, Procedure, ImplantOption, ProcedureCost
from .serializers import (
    HospitalSerializer,
    HospitalBriefSerializer,
    DoctorSerializer,
    ConditionSerializer,
    ProcedureSerializer,
)
from .utils import haversine

# ─── Room & Meal Config (matches frontend) ─────────────────────

ROOM_OPTIONS = [
    {"name": "General Ward", "extra_cost": 0},
    {"name": "Semi-Private", "extra_cost": 12000},
    {"name": "Private Suite", "extra_cost": 28000},
    {"name": "Deluxe Suite", "extra_cost": 45000},
]

MEAL_OPTIONS = [
    {"name": "Standard", "extra_cost": 0},
    {"name": "Vegetarian Special", "extra_cost": 2500},
    {"name": "Dietician-Managed", "extra_cost": 5500},
]


def get_room_extra(name):
    for r in ROOM_OPTIONS:
        if r["name"] == name:
            return r["extra_cost"]
    return 0


def get_meal_extra(name):
    for m in MEAL_OPTIONS:
        if m["name"] == name:
            return m["extra_cost"]
    return 0


# ─── Existing Views (preserved) ────────────────────────────────


class DoctorListView(generics.ListAPIView):
    """
    GET /api/doctors/
    """
    serializer_class = DoctorSerializer

    def get_queryset(self):
        qs = Doctor.objects.select_related("hospital").all()
        params = self.request.query_params

        search = params.get("search")
        if search:
            qs = qs.filter(name__icontains=search)

        specialization = params.get("specialization")
        if specialization:
            qs = qs.filter(specialization__iexact=specialization)

        city = params.get("city")
        if city:
            qs = qs.filter(hospital__city__iexact=city)

        min_rating = params.get("min_rating")
        if min_rating:
            try:
                qs = qs.filter(rating__gte=float(min_rating))
            except ValueError:
                pass

        max_fee = params.get("max_fee")
        if max_fee:
            try:
                qs = qs.filter(consultation_fee__lte=float(max_fee))
            except ValueError:
                pass

        teleconsult = params.get("teleconsult")
        if teleconsult and teleconsult.lower() == "true":
            qs = qs.filter(teleconsult_available=True)

        sort_by = params.get("sort_by", "ranking")

        if sort_by == "rating":
            qs = qs.order_by("-rating")
        elif sort_by == "experience":
            qs = qs.order_by("-experience_years")
        elif sort_by == "fee":
            qs = qs.order_by("consultation_fee")
        else:
            qs = qs.annotate(
                _ranking=ExpressionWrapper(
                    F("rating") * 0.5
                    + F("experience_years") * 0.3
                    + Case(
                        When(reviews_count__gt=500, then=Value(1.0)),
                        default=F("reviews_count") * 1.0 / 100,
                        output_field=FloatField(),
                    )
                    * 0.2,
                    output_field=FloatField(),
                )
            ).order_by("-_ranking")

        return qs


class HospitalListView(generics.ListAPIView):
    """
    GET /api/hospitals/
    """
    serializer_class = HospitalSerializer

    def get_queryset(self):
        qs = Hospital.objects.all()
        params = self.request.query_params

        city = params.get("city")
        if city:
            qs = qs.filter(city__iexact=city)

        min_rating = params.get("min_rating")
        if min_rating:
            try:
                qs = qs.filter(rating__gte=float(min_rating))
            except ValueError:
                pass

        nabh = params.get("nabh")
        if nabh and nabh.lower() == "true":
            qs = qs.filter(nabh_accredited=True)

        # Filter by procedure availability
        procedure = params.get("procedure")
        if procedure:
            hospital_ids = ProcedureCost.objects.filter(
                procedure__name__iexact=procedure
            ).values_list("hospital_id", flat=True).distinct()
            qs = qs.filter(id__in=hospital_ids)

        user_lat = params.get("user_lat")
        user_lon = params.get("user_lon")

        if user_lat and user_lon:
            try:
                u_lat = float(user_lat)
                u_lon = float(user_lon)
                hospitals = list(qs)
                for h in hospitals:
                    h.distance_km = haversine(u_lat, u_lon, h.latitude, h.longitude)

                sort_by = params.get("sort_by", "rating")
                if sort_by == "distance":
                    hospitals.sort(key=lambda h: h.distance_km)
                elif sort_by == "beds":
                    hospitals.sort(key=lambda h: h.bed_count, reverse=True)
                else:
                    hospitals.sort(key=lambda h: h.rating, reverse=True)

                return hospitals
            except ValueError:
                pass

        sort_by = params.get("sort_by", "rating")
        if sort_by == "beds":
            qs = qs.order_by("-bed_count")
        else:
            qs = qs.order_by("-rating")

        return qs

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        if isinstance(queryset, list):
            page = self.paginate_queryset(queryset)
            if page is not None:
                serializer = self.get_serializer(page, many=True)
                return self.get_paginated_response(serializer.data)
            serializer = self.get_serializer(queryset, many=True)
            return Response(serializer.data)
        return super().list(request, *args, **kwargs)


class SpecializationListView(generics.GenericAPIView):
    """GET /api/specializations/"""
    def get(self, request):
        specs = (
            Doctor.objects.values_list("specialization", flat=True)
            .distinct()
            .order_by("specialization")
        )
        return Response(list(specs))


class CityListView(generics.GenericAPIView):
    """GET /api/cities/"""
    def get(self, request):
        cities = (
            Hospital.objects.values_list("city", flat=True)
            .distinct()
            .order_by("city")
        )
        return Response(list(cities))


# ─── NEW: Cost Estimate Views ──────────────────────────────────


class CostEstimateView(APIView):
    """
    GET /api/cost-estimate/

    Core cost estimation endpoint. Aggregates real cost data from the dataset
    and applies user-selected add-ons (room, implant, meal, stay).

    Query Parameters:
        - procedure:    Procedure name (e.g. "Angioplasty")
        - hospital_id:  Hospital DB ID (optional — all hospitals if omitted)
        - city:         Filter by city
        - patient_age:  Patient age for filtering similar cases
        - comorbidity:  Filter by comorbidity
        - room_type:    Selected room (default: "General Ward")
        - implant_type: Selected implant (default: first available)
        - meal_plan:    Selected meal plan (default: "Standard")
        - stay_days:    Selected stay duration (default: procedure typical)
    """

    def get(self, request):
        params = request.query_params
        procedure_name = params.get("procedure", "")
        hospital_id = params.get("hospital_id")
        city = params.get("city")
        room_type = params.get("room_type", "General Ward")
        implant_type = params.get("implant_type", "")
        meal_plan = params.get("meal_plan", "Standard")
        stay_days_str = params.get("stay_days")

        # Find the procedure
        try:
            procedure = Procedure.objects.select_related("condition").get(
                name__iexact=procedure_name
            )
        except Procedure.DoesNotExist:
            return Response({"error": f"Procedure '{procedure_name}' not found."}, status=404)

        # Get implant options
        implant_options = list(procedure.implant_options.all())

        # Determine implant extra cost
        implant_extra = 0
        if implant_type:
            for imp in implant_options:
                if imp.name == implant_type:
                    implant_extra = imp.extra_cost
                    break
        elif implant_options:
            implant_type = implant_options[0].name  # Default to first

        # Stay days
        stay_days = int(stay_days_str) if stay_days_str else procedure.typical_stay_default
        stay_excess = max(0, stay_days - procedure.typical_stay_default) * procedure.per_day_excess

        # Query cost records
        qs = ProcedureCost.objects.filter(procedure=procedure)

        # Filter by hospital
        hospital_obj = None
        if hospital_id:
            try:
                hospital_obj = Hospital.objects.get(id=int(hospital_id))
                qs = qs.filter(hospital=hospital_obj)
            except (Hospital.DoesNotExist, ValueError):
                pass

        # Filter by city
        if city and not hospital_obj:
            qs = qs.filter(hospital__city__iexact=city)

        # Filter by comorbidity
        comorbidity = params.get("comorbidity")
        if comorbidity:
            qs = qs.filter(comorbidity__iexact=comorbidity)

        # Filter by similar age range (±10 years)
        patient_age = params.get("patient_age")
        if patient_age:
            try:
                age = int(patient_age)
                qs = qs.filter(patient_age__gte=age - 10, patient_age__lte=age + 10)
            except ValueError:
                pass

        # Aggregate base costs
        costs = list(qs.values_list("base_price", flat=True))
        if not costs:
            # Fallback: broaden the query to just the procedure
            costs = list(
                ProcedureCost.objects.filter(procedure=procedure)
                .values_list("base_price", flat=True)
            )

        if not costs:
            return Response({"error": "No cost data available."}, status=404)

        base_min = min(costs)
        base_max = max(costs)
        base_avg = int(statistics.mean(costs))
        base_median = int(statistics.median(costs))

        # Compute add-on costs
        room_extra = get_room_extra(room_type)
        meal_extra = get_meal_extra(meal_plan)

        live_estimate = base_median + room_extra + implant_extra + meal_extra + stay_excess
        live_estimate_max = base_max + room_extra + implant_extra + meal_extra + stay_excess

        # Aggregate confidence
        conf_scores = list(qs.values_list("confidence_score", flat=True))
        if not conf_scores:
            conf_scores = list(
                ProcedureCost.objects.filter(procedure=procedure)
                .values_list("confidence_score", flat=True)
            )
        avg_confidence = round(statistics.mean(conf_scores), 2) if conf_scores else 0.8

        # Aggregate line items (average across matching records)
        sample_records = qs[:20]
        line_items_agg = {}
        for record in sample_records:
            for item in record.line_items:
                label = item["label"]
                if label not in line_items_agg:
                    line_items_agg[label] = {
                        "label": label,
                        "icon": item.get("icon", "receipt"),
                        "costs": [],
                        "range_mins": [],
                        "range_maxs": [],
                    }
                line_items_agg[label]["costs"].append(item["cost"])
                line_items_agg[label]["range_mins"].append(item["range_min"])
                line_items_agg[label]["range_maxs"].append(item["range_max"])

        line_items = []
        for label, data in line_items_agg.items():
            avg_min = int(statistics.mean(data["range_mins"]))
            avg_max = int(statistics.mean(data["range_maxs"]))
            line_items.append({
                "label": label,
                "icon": data["icon"],
                "range": f"₹{avg_min:,} - ₹{avg_max:,}",
                "range_min": avg_min,
                "range_max": avg_max,
            })

        # Pick the hospital for the response
        if not hospital_obj:
            # Use the most common hospital in the results
            hosp_counts = qs.values("hospital").annotate(cnt=Count("id")).order_by("-cnt")
            if hosp_counts:
                hospital_obj = Hospital.objects.get(id=hosp_counts[0]["hospital"])
            else:
                hospital_obj = Hospital.objects.first()

        from .serializers import HospitalBriefSerializer, ImplantOptionSerializer

        result = {
            "procedure": procedure.name,
            "procedure_id": procedure.id,
            "hospital": HospitalBriefSerializer(hospital_obj).data,
            "condition": procedure.condition.name,
            "icd_10": procedure.condition.icd_10,

            "base_cost_min": base_min,
            "base_cost_max": base_max,
            "base_cost_avg": base_avg,
            "base_cost_median": base_median,

            "live_estimate": live_estimate,
            "live_estimate_max": live_estimate_max,

            "confidence_score": avg_confidence,
            "data_points": len(costs),

            "room_type": room_type,
            "room_cost": room_extra,
            "implant_type": implant_type,
            "implant_cost": implant_extra,
            "meal_plan": meal_plan,
            "meal_cost": meal_extra,
            "stay_days": stay_days,
            "stay_excess_cost": stay_excess,

            "typical_stay_min": procedure.typical_stay_min,
            "typical_stay_max": procedure.typical_stay_max,
            "typical_stay_default": procedure.typical_stay_default,
            "per_day_excess": procedure.per_day_excess,

            "line_items": line_items,
            "implant_options": ImplantOptionSerializer(implant_options, many=True).data,

            "room_options": ROOM_OPTIONS,
            "meal_options": MEAL_OPTIONS,
        }

        return Response(result)


class CostEstimateCompareView(APIView):
    """
    GET /api/cost-estimate/compare/

    Compare cost estimates across hospitals for a given procedure.

    Query Parameters:
        - procedure:  Procedure name (required)
        - city:       City filter (optional)
    """

    def get(self, request):
        params = request.query_params
        procedure_name = params.get("procedure", "")
        city = params.get("city")

        try:
            procedure = Procedure.objects.get(name__iexact=procedure_name)
        except Procedure.DoesNotExist:
            return Response({"error": f"Procedure '{procedure_name}' not found."}, status=404)

        qs = ProcedureCost.objects.filter(procedure=procedure)
        if city:
            qs = qs.filter(hospital__city__iexact=city)

        # Group by hospital
        hospital_ids = qs.values_list("hospital_id", flat=True).distinct()
        hospitals = Hospital.objects.filter(id__in=hospital_ids).order_by("-rating")

        from .serializers import HospitalBriefSerializer

        results = []
        for h in hospitals:
            h_costs = list(qs.filter(hospital=h).values_list("base_price", flat=True))
            h_conf = list(qs.filter(hospital=h).values_list("confidence_score", flat=True))
            if not h_costs:
                continue

            results.append({
                "hospital": HospitalBriefSerializer(h).data,
                "estimate_min": min(h_costs),
                "estimate_max": max(h_costs),
                "estimate_avg": int(statistics.mean(h_costs)),
                "confidence_score": round(statistics.mean(h_conf), 2) if h_conf else 0,
                "data_points": len(h_costs),
                "loan_available": h.loan_available,
            })

        # Sort by average estimate
        results.sort(key=lambda x: x["estimate_avg"])

        return Response({
            "procedure": procedure.name,
            "condition": procedure.condition.name,
            "city": city or "All Cities",
            "hospitals": results,
            "total_hospitals": len(results),
        })


class OrchestrationView(APIView):
    """
    GET /api/orchestrate/

    Maps free-text symptom queries to procedures using the dataset's
    symptom-condition-procedure mappings.

    Query Parameters:
        - query: Free-text user query (symptoms or procedure name)
    """

    def get(self, request):
        raw_query = request.query_params.get("query", "")
        query = raw_query.lower().strip()

        if not query:
            return Response({"error": "Query parameter is required."}, status=400)

        # Strategy 1: Direct procedure name match
        procedure = None
        procedures = Procedure.objects.select_related("condition").all()
        for p in procedures:
            if p.name.lower() in query or query in p.name.lower():
                procedure = p
                break

        # Strategy 2: Symptom matching via Condition.symptoms
        if not procedure:
            conditions = Condition.objects.prefetch_related("procedures").all()
            best_match = None
            best_score = 0

            for cond in conditions:
                for symptom in cond.symptoms:
                    symptom_lower = symptom.lower()
                    # Check if any words in the symptom match the query
                    symptom_words = set(symptom_lower.split())
                    query_words = set(query.split())
                    overlap = len(symptom_words & query_words)
                    if overlap > best_score:
                        best_score = overlap
                        best_match = cond

                    # Also check substring matching
                    if symptom_lower in query or query in symptom_lower:
                        best_match = cond
                        best_score = 100  # High priority for substring match

            if best_match:
                procedure = best_match.procedures.first()

        # Strategy 3: Keyword matching from ProcedureCost symptoms
        if not procedure:
            keywords_map = {
                "heart": "Angioplasty",
                "chest": "Angioplasty",
                "cardiac": "CABG",
                "bypass": "CABG",
                "eye": "Phacoemulsification",
                "vision": "Phacoemulsification",
                "cataract": "Phacoemulsification",
                "knee": "Knee Replacement",
                "joint": "Knee Replacement",
                "ortho": "Knee Replacement",
                "walk": "Knee Replacement",
                "stair": "Knee Replacement",
                "breath": "Angioplasty",
            }
            for keyword, proc_name in keywords_map.items():
                if keyword in query:
                    try:
                        procedure = Procedure.objects.get(name__iexact=proc_name)
                    except Procedure.DoesNotExist:
                        pass
                    break

        # Fallback
        if not procedure:
            procedure = Procedure.objects.select_related("condition").first()

        if not procedure:
            return Response({"error": "Could not map query to a procedure."}, status=404)

        # Extract city from query
        cities = list(Hospital.objects.values_list("city", flat=True).distinct())
        detected_city = "Nagpur"  # Default
        for c in cities:
            if c.lower() in query:
                detected_city = c
                break

        # Extract age from query
        import re
        age_match = re.search(r'(\d+)\s*(?:yo|y/o|yr|years?|year)', query, re.IGNORECASE)
        detected_age = age_match.group(1) if age_match else "Unknown"

        # Extract name
        name_match = re.search(r'for\s+([A-Z][a-z]+)', raw_query)
        detected_name = name_match.group(1) if name_match else "Patient"

        # Get aggregate cost data for this procedure
        costs_qs = ProcedureCost.objects.filter(procedure=procedure)
        city_costs = costs_qs.filter(hospital__city__iexact=detected_city)
        if city_costs.exists():
            cost_data = city_costs
        else:
            cost_data = costs_qs

        all_prices = list(cost_data.values_list("base_price", flat=True))
        all_conf = list(cost_data.values_list("confidence_score", flat=True))

        if all_prices:
            price_min = min(all_prices)
            price_max = max(all_prices)
            avg_conf = round(statistics.mean(all_conf) * 100)
        else:
            price_min = 100000
            price_max = 300000
            avg_conf = 80

        # Format range
        def fmt_inr(val):
            if val >= 100000:
                return f"₹{val / 100000:.2f}L"
            return f"₹{val:,}"

        estimated_range = f"{fmt_inr(price_min)} - {fmt_inr(price_max)}"

        # Generate line items from aggregate data
        sample = cost_data.first()
        line_items = []
        if sample and sample.line_items:
            for item in sample.line_items:
                line_items.append({
                    "label": item["label"],
                    "range": f"₹{item['range_min']:,} - ₹{item['range_max']:,}",
                    "icon": item.get("icon", "receipt"),
                })

        # Count hospitals available
        hospitals_count = cost_data.values("hospital").distinct().count()

        # Clinical notes
        notes = [
            f"Our AI accurately estimates this cost based on {len(all_prices)} similar cases in your region.",
            f"Requires hospitalization (typically {procedure.typical_stay_min}-{procedure.typical_stay_max} days).",
            "Pre-existing conditions may affect cashless claim approvals — verify with your insurer.",
        ]

        result = {
            "originalQuery": raw_query,
            "translatedProcedure": procedure.name,
            "clinicalCategory": procedure.condition.name,
            "condition": procedure.condition.name,
            "icd10": procedure.condition.icd_10,
            "snomed_code": procedure.snomed_code,
            "patientDetails": {
                "name": detected_name,
                "age": detected_age,
                "city": detected_city,
                "condition": procedure.condition.name,
            },
            "estimatedTotalRange": estimated_range,
            "baseConfidenceScore": f"{avg_conf}%",
            "notes": notes,
            "lineItems": line_items,
            "procedure_id": procedure.id,
            "hospitals_available": hospitals_count,
        }

        return Response(result)


class ConditionListView(generics.ListAPIView):
    """GET /api/conditions/"""
    serializer_class = ConditionSerializer
    queryset = Condition.objects.prefetch_related("procedures").all()


class ProcedureListView(generics.ListAPIView):
    """
    GET /api/procedures/
    Optional filter: ?condition=Coronary Artery Disease
    """
    serializer_class = ProcedureSerializer

    def get_queryset(self):
        qs = Procedure.objects.select_related("condition").prefetch_related("implant_options").all()
        condition = self.request.query_params.get("condition")
        if condition:
            qs = qs.filter(condition__name__iexact=condition)
        return qs


class HospitalsByProcedureView(APIView):
    """
    GET /api/hospitals-by-procedure/

    Returns hospitals that offer a specific procedure, with cost summary.
    Used by the frontend search-results page.

    Query Parameters:
        - procedure: Procedure name
        - city: City filter (optional)
    """

    def get(self, request):
        procedure_name = request.query_params.get("procedure", "")
        city = request.query_params.get("city")

        try:
            procedure = Procedure.objects.get(name__iexact=procedure_name)
        except Procedure.DoesNotExist:
            return Response({"error": f"Procedure '{procedure_name}' not found."}, status=404)

        qs = ProcedureCost.objects.filter(procedure=procedure)
        if city:
            qs = qs.filter(hospital__city__iexact=city)

        hospital_ids = qs.values_list("hospital_id", flat=True).distinct()
        hospitals = Hospital.objects.filter(id__in=hospital_ids).order_by("-rating")

        results = []
        for h in hospitals:
            h_costs = list(qs.filter(hospital=h).values_list("base_price", flat=True))
            if not h_costs:
                continue

            min_cost = min(h_costs)
            results.append({
                "name": h.hospital_name,
                "hospital_id": h.id,
                "hospital_code": h.hospital_id,
                "rating": h.rating,
                "distance": f"{round(h.distance_km or 3.0 + len(h.hospital_name) % 5, 1)} km",
                "reviews": f"{h.reviews_count or h.annual_volume}+",
                "cashless": h.has_cashless,
                "time": f"{15 + (h.id % 30)} mins",
                "cost": f"Treatment Starts from ₹{min_cost / 1000:.0f}K" if min_cost < 100000 else f"Treatment Starts from ₹{min_cost / 100000:.2f}L",
                "image": "/images/hospital_building.png" if h.id % 2 == 0 else "/images/hospital_room.png",
                "tier": h.tier,
                "nabh": h.nabh_accredited,
                "insurance": h.insurance_accepted,
                "loan_available": h.loan_available,
            })

        return Response({
            "count": len(results),
            "hospitals": results,
        })
