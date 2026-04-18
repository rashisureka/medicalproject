"""
DRF Serializers for Hospital, Doctor, and Cost Estimate models.
"""
from rest_framework import serializers
from .models import Hospital, Doctor, Condition, Procedure, ImplantOption, ProcedureCost


class HospitalSerializer(serializers.ModelSerializer):
    """Serialises Hospital with all fields."""

    distance_km = serializers.FloatField(read_only=True)

    class Meta:
        model = Hospital
        fields = [
            "id",
            "hospital_id",
            "hospital_name",
            "city",
            "area",
            "address",
            "tier",
            "latitude",
            "longitude",
            "distance_km",
            "bed_count",
            "icu_beds",
            "annual_volume",
            "ambulance_available",
            "pharmacy_available",
            "diagnostics_available",
            "nabh_accredited",
            "rating",
            "reviews_count",
            "cleanliness_rating",
            "staff_rating",
            "infrastructure_rating",
            "has_cashless",
            "insurance_accepted",
            "insurance_partners",
            "loan_available",
        ]


class HospitalBriefSerializer(serializers.ModelSerializer):
    """Compact hospital serializer for listing/comparison views."""

    class Meta:
        model = Hospital
        fields = [
            "id",
            "hospital_id",
            "hospital_name",
            "city",
            "tier",
            "rating",
            "nabh_accredited",
            "has_cashless",
            "insurance_accepted",
            "loan_available",
            "annual_volume",
        ]


class DoctorSerializer(serializers.ModelSerializer):
    """Serialises Doctor with nested Hospital data and ranking score."""

    hospital = HospitalSerializer(read_only=True)
    ranking_score = serializers.FloatField(read_only=True)

    class Meta:
        model = Doctor
        fields = [
            "id",
            "name",
            "gender",
            "age",
            "specialization",
            "experience_years",
            "education",
            "hospital",
            "consultation_fee",
            "availability_days",
            "availability_time",
            "teleconsult_available",
            "rating",
            "reviews_count",
            "ranking_score",
        ]


class ConditionSerializer(serializers.ModelSerializer):
    """Serialises Condition with procedure list."""

    procedures = serializers.SerializerMethodField()

    class Meta:
        model = Condition
        fields = ["id", "name", "icd_10", "symptoms", "procedures"]

    def get_procedures(self, obj):
        return list(obj.procedures.values_list("name", flat=True))


class ImplantOptionSerializer(serializers.ModelSerializer):
    """Serialises ImplantOption."""

    class Meta:
        model = ImplantOption
        fields = [
            "id",
            "name",
            "price_range_min",
            "price_range_max",
            "extra_cost",
            "description",
        ]


class ProcedureSerializer(serializers.ModelSerializer):
    """Serialises Procedure with condition and implant options."""

    condition_name = serializers.CharField(source="condition.name", read_only=True)
    icd_10 = serializers.CharField(source="condition.icd_10", read_only=True)
    implant_options = ImplantOptionSerializer(many=True, read_only=True)

    class Meta:
        model = Procedure
        fields = [
            "id",
            "name",
            "condition_name",
            "icd_10",
            "snomed_code",
            "typical_stay_min",
            "typical_stay_max",
            "typical_stay_default",
            "per_day_excess",
            "implant_options",
        ]


class CostEstimateResponseSerializer(serializers.Serializer):
    """Output serializer for the cost estimation endpoint."""

    procedure = serializers.CharField()
    procedure_id = serializers.IntegerField()
    hospital = HospitalBriefSerializer()
    condition = serializers.CharField()
    icd_10 = serializers.CharField()

    # Aggregated cost range
    base_cost_min = serializers.IntegerField()
    base_cost_max = serializers.IntegerField()
    base_cost_avg = serializers.IntegerField()
    base_cost_median = serializers.IntegerField()

    # Live estimate (with add-ons applied)
    live_estimate = serializers.IntegerField()
    live_estimate_max = serializers.IntegerField()

    # Confidence
    confidence_score = serializers.FloatField()
    data_points = serializers.IntegerField()

    # Current selections
    room_type = serializers.CharField()
    room_cost = serializers.IntegerField()
    implant_type = serializers.CharField()
    implant_cost = serializers.IntegerField()
    meal_plan = serializers.CharField()
    meal_cost = serializers.IntegerField()
    stay_days = serializers.IntegerField()
    stay_excess_cost = serializers.IntegerField()

    # Config for the UI
    typical_stay_min = serializers.IntegerField()
    typical_stay_max = serializers.IntegerField()
    typical_stay_default = serializers.IntegerField()
    per_day_excess = serializers.IntegerField()

    # Breakdown
    line_items = serializers.ListField()
    implant_options = ImplantOptionSerializer(many=True)

    # Room and meal options (static config for UI)
    room_options = serializers.ListField()
    meal_options = serializers.ListField()


class HospitalCompareSerializer(serializers.Serializer):
    """Output serializer for the hospital comparison endpoint."""

    hospital = HospitalBriefSerializer()
    estimate_min = serializers.IntegerField()
    estimate_max = serializers.IntegerField()
    estimate_avg = serializers.IntegerField()
    confidence_score = serializers.FloatField()
    data_points = serializers.IntegerField()
    loan_available = serializers.BooleanField()


class OrchestrationResponseSerializer(serializers.Serializer):
    """Output serializer for the orchestration/symptom-to-procedure endpoint."""

    original_query = serializers.CharField()
    translated_procedure = serializers.CharField()
    clinical_category = serializers.CharField()
    condition = serializers.CharField()
    icd_10 = serializers.CharField()
    snomed_code = serializers.IntegerField()
    patient_details = serializers.DictField()
    estimated_total_range = serializers.CharField()
    base_confidence_score = serializers.CharField()
    notes = serializers.ListField()
    line_items = serializers.ListField()
    procedure_id = serializers.IntegerField()
    hospitals_available = serializers.IntegerField()
