"""
Database models for Healthcare Providers.
"""
from django.db import models


class Hospital(models.Model):
    """Hospital entity with location, facilities, and ratings."""

    hospital_name = models.CharField(max_length=200)
    city = models.CharField(max_length=100)
    area = models.CharField(max_length=150)
    address = models.TextField()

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
    insurance_partners = models.JSONField(
        default=list,
        blank=True,
        help_text="List of accepted insurance provider names.",
    )

    class Meta:
        ordering = ["-rating"]

    def __str__(self):
        return f"{self.hospital_name} — {self.area}, {self.city}"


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
