"""
Database models for Healthcare Providers.
"""
from django.db import models


class Hospital(models.Model):
    """Hospital entity with location, facilities, and ratings."""

    hospital_id = models.CharField(max_length=20, unique=True, default="")
    hospital_name = models.CharField(max_length=200)
    city = models.CharField(max_length=100)
    area = models.CharField(max_length=150, blank=True, default="")
    address = models.TextField(blank=True, default="")
    tier = models.CharField(
        max_length=20,
        choices=[("Budget", "Budget"), ("Mid-Tier", "Mid-Tier"), ("Premium", "Premium")],
        default="Mid-Tier",
    )

    # Geolocation
    latitude = models.FloatField(default=0.0)
    longitude = models.FloatField(default=0.0)
    distance_km = models.FloatField(
        default=0.0,
        help_text="Static fallback distance; dynamically computed in API.",
    )

    # Capacity
    bed_count = models.PositiveIntegerField(default=0)
    icu_beds = models.PositiveIntegerField(default=0)
    annual_volume = models.PositiveIntegerField(default=0)

    # Facilities
    ambulance_available = models.BooleanField(default=False)
    pharmacy_available = models.BooleanField(default=False)
    diagnostics_available = models.BooleanField(default=False)
    nabh_accredited = models.BooleanField(default=False)

    # Ratings
    rating = models.FloatField(default=0.0)
    reviews_count = models.PositiveIntegerField(default=0)
    cleanliness_rating = models.FloatField(default=0.0)
    staff_rating = models.FloatField(default=0.0)
    infrastructure_rating = models.FloatField(default=0.0)

    # Insurance
    has_cashless = models.BooleanField(default=False)
    insurance_accepted = models.CharField(
        max_length=300,
        blank=True,
        default="",
        help_text="Comma-separated list or description of accepted insurers.",
    )
    insurance_partners = models.JSONField(
        default=list,
        blank=True,
        help_text="List of accepted insurance provider names.",
    )

    # Loan
    loan_available = models.BooleanField(default=False)

    class Meta:
        ordering = ["-rating"]

    def __str__(self):
        return f"{self.hospital_name} — {self.city}"


class Doctor(models.Model):
    """Doctor entity linked to a hospital."""

    GENDER_CHOICES = [
        ("Male", "Male"),
        ("Female", "Female"),
        ("Other", "Other"),
    ]

    name = models.CharField(max_length=200)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES)
    age = models.PositiveIntegerField()

    specialization = models.CharField(max_length=100)
    experience_years = models.PositiveIntegerField()
    education = models.CharField(max_length=300)

    hospital = models.ForeignKey(
        Hospital,
        on_delete=models.CASCADE,
        related_name="doctors",
    )

    consultation_fee = models.DecimalField(max_digits=8, decimal_places=2)

    availability_days = models.CharField(
        max_length=100,
        help_text="e.g. Mon-Fri, Mon-Sat",
    )
    availability_time = models.CharField(
        max_length=100,
        help_text="e.g. 10:00 AM - 4:00 PM",
    )

    teleconsult_available = models.BooleanField(default=False)

    rating = models.FloatField(default=0.0)
    reviews_count = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-rating"]

    def __str__(self):
        return f"Dr. {self.name} ({self.specialization})"

    @property
    def ranking_score(self):
        """
        Smart ranking score:
        score = (rating * 0.5) + (experience_years * 0.3) + (reviews_count * 0.2)
        Normalise reviews_count to a 0–5 scale (cap at 500 reviews).
        """
        normalised_reviews = min(self.reviews_count, 500) / 100
        return round(
            (self.rating * 0.5)
            + (self.experience_years * 0.3)
            + (normalised_reviews * 0.2),
            2,
        )


class Condition(models.Model):
    """Medical condition (e.g. Coronary Artery Disease, Cataract)."""

    name = models.CharField(max_length=200, unique=True)
    icd_10 = models.CharField(max_length=20, help_text="ICD-10 diagnosis code")
    symptoms = models.JSONField(
        default=list,
        blank=True,
        help_text="List of symptom phrases that map to this condition.",
    )

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.icd_10})"


class Procedure(models.Model):
    """Medical procedure linked to a condition."""

    name = models.CharField(max_length=200)
    condition = models.ForeignKey(
        Condition,
        on_delete=models.CASCADE,
        related_name="procedures",
    )
    snomed_code = models.BigIntegerField(default=0, help_text="SNOMED CT code")
    typical_stay_min = models.PositiveIntegerField(default=1)
    typical_stay_max = models.PositiveIntegerField(default=7)
    typical_stay_default = models.PositiveIntegerField(default=3)
    per_day_excess = models.PositiveIntegerField(
        default=5000, help_text="Extra cost per day beyond typical stay."
    )

    class Meta:
        ordering = ["name"]
        unique_together = ["name", "condition"]

    def __str__(self):
        return f"{self.name} — {self.condition.name}"


class ImplantOption(models.Model):
    """Implant/device option for a procedure."""

    procedure = models.ForeignKey(
        Procedure,
        on_delete=models.CASCADE,
        related_name="implant_options",
    )
    name = models.CharField(max_length=200)
    price_range_min = models.PositiveIntegerField(default=0)
    price_range_max = models.PositiveIntegerField(default=0)
    extra_cost = models.PositiveIntegerField(
        default=0, help_text="Additional cost above base implant."
    )
    description = models.CharField(max_length=300, blank=True, default="")

    class Meta:
        ordering = ["extra_cost"]

    def __str__(self):
        return f"{self.name} for {self.procedure.name}"


class ProcedureCost(models.Model):
    """
    Individual cost record from the dataset.
    Represents a single (hospital × procedure × patient scenario) data point.
    """

    hospital = models.ForeignKey(
        Hospital,
        on_delete=models.CASCADE,
        related_name="procedure_costs",
    )
    procedure = models.ForeignKey(
        Procedure,
        on_delete=models.CASCADE,
        related_name="costs",
    )

    # Patient context
    patient_age = models.PositiveIntegerField()
    patient_gender = models.CharField(max_length=10)
    comorbidity = models.CharField(max_length=100, blank=True, default="")
    user_query_symptoms = models.CharField(max_length=300, blank=True, default="")

    # Cost data
    total_price = models.PositiveIntegerField()
    base_price = models.PositiveIntegerField(default=0)
    confidence_score = models.FloatField(default=0.0)

    # Options chosen for this record
    room_type = models.CharField(max_length=50, default="General Ward")
    room_cost = models.PositiveIntegerField(default=0)
    meal_plan = models.CharField(max_length=50, default="Standard")
    meal_cost = models.PositiveIntegerField(default=0)
    implant_type = models.CharField(max_length=100, default="")
    implant_cost = models.PositiveIntegerField(default=0)
    stay_days = models.PositiveIntegerField(default=3)

    # Line item breakdown (JSON)
    line_items = models.JSONField(default=list, blank=True)

    class Meta:
        ordering = ["-confidence_score"]

    def __str__(self):
        return f"{self.procedure} @ {self.hospital} — ₹{self.total_price}"
