"""
API views for Doctors and Hospitals with filtering, sorting, and search.
"""
from rest_framework import generics
from rest_framework.response import Response
from django.db.models import F, Value, FloatField, ExpressionWrapper, Case, When

from .models import Hospital, Doctor
from .serializers import HospitalSerializer, DoctorSerializer
from .utils import haversine


class DoctorListView(generics.ListAPIView):
    """
    GET /api/doctors/

    Query Parameters:
        - search:           Search by doctor name (case-insensitive)
        - specialization:   Filter by specialization (exact, case-insensitive)
        - city:             Filter by hospital city (case-insensitive)
        - min_rating:       Minimum doctor rating (float)
        - max_fee:          Maximum consultation fee (float)
        - teleconsult:      Filter teleconsult availability (true/false)
        - sort_by:          Sort field: rating | experience | fee | ranking (default: ranking)
    """

    serializer_class = DoctorSerializer

    def get_queryset(self):
        qs = Doctor.objects.select_related("hospital").all()
        params = self.request.query_params

        # --- Filters ---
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

        # --- Sorting ---
        sort_by = params.get("sort_by", "ranking")

        if sort_by == "rating":
            qs = qs.order_by("-rating")
        elif sort_by == "experience":
            qs = qs.order_by("-experience_years")
        elif sort_by == "fee":
            qs = qs.order_by("consultation_fee")
        else:
            # Default: smart ranking score (descending)
            # score = (rating * 0.5) + (experience * 0.3) + (normalised_reviews * 0.2)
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

    Query Parameters:
        - city:         Filter by city (case-insensitive)
        - min_rating:   Minimum hospital rating (float)
        - nabh:         Filter NABH accredited (true/false)
        - sort_by:      Sort field: rating | distance | beds (default: rating)
        - user_lat:     User latitude for distance calculation
        - user_lon:     User longitude for distance calculation
    """

    serializer_class = HospitalSerializer

    def get_queryset(self):
        qs = Hospital.objects.all()
        params = self.request.query_params

        # --- Filters ---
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

        # --- Distance calculation ---
        user_lat = params.get("user_lat")
        user_lon = params.get("user_lon")

        if user_lat and user_lon:
            try:
                u_lat = float(user_lat)
                u_lon = float(user_lon)
                # Update distance_km in-memory for each hospital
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

        # --- Sorting (no user location) ---
        sort_by = params.get("sort_by", "rating")
        if sort_by == "beds":
            qs = qs.order_by("-bed_count")
        else:
            qs = qs.order_by("-rating")

        return qs

    def list(self, request, *args, **kwargs):
        """Override to handle in-memory sorted list when distance is computed."""
        queryset = self.get_queryset()

        # If we got a plain list (distance-sorted), paginate manually
        if isinstance(queryset, list):
            page = self.paginate_queryset(queryset)
            if page is not None:
                serializer = self.get_serializer(page, many=True)
                return self.get_paginated_response(serializer.data)
            serializer = self.get_serializer(queryset, many=True)
            return Response(serializer.data)

        return super().list(request, *args, **kwargs)


class SpecializationListView(generics.GenericAPIView):
    """
    GET /api/specializations/
    Returns distinct specialization values for filter dropdown.
    """

    def get(self, request):
        specs = (
            Doctor.objects.values_list("specialization", flat=True)
            .distinct()
            .order_by("specialization")
        )
        return Response(list(specs))


class CityListView(generics.GenericAPIView):
    """
    GET /api/cities/
    Returns distinct city values for filter dropdown.
    """

    def get(self, request):
        cities = (
            Hospital.objects.values_list("city", flat=True)
            .distinct()
            .order_by("city")
        )
        return Response(list(cities))
