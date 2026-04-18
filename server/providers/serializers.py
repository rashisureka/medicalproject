"""
DRF Serializers for Hospital and Doctor models.
"""
from rest_framework import serializers
from .models import Hospital, Doctor


class HospitalSerializer(serializers.ModelSerializer):
    """Serialises Hospital with all fields."""

    distance_km = serializers.FloatField(read_only=True)

    class Meta:
        model = Hospital
        fields = [
            "id",
            "hospital_name",
            "city",
            "area",
            "address",
            "latitude",
            "longitude",
            "distance_km",
            "bed_count",
            "icu_beds",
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
            "insurance_partners",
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
