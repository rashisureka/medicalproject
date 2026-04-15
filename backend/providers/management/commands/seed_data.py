"""
Management command to seed the database with realistic fake data
using the Faker library.

Usage:
    python manage.py seed_data
    python manage.py seed_data --flush   # Clear existing data first
"""
import random
from decimal import Decimal

from django.core.management.base import BaseCommand
from faker import Faker

from providers.models import Hospital, Doctor

fake = Faker("en_IN")

# ---------------------------------------------------------------------------
# Constants for realistic Indian healthcare data
# ---------------------------------------------------------------------------

CITIES_COORDS = {
    "Mumbai": {"lat": 19.0760, "lon": 72.8777, "areas": ["Andheri", "Bandra", "Dadar", "Juhu", "Powai", "Worli"]},
    "Delhi": {"lat": 28.6139, "lon": 77.2090, "areas": ["Saket", "Dwarka", "Rohini", "Vasant Kunj", "Nehru Place"]},
    "Bangalore": {"lat": 12.9716, "lon": 77.5946, "areas": ["Koramangala", "Whitefield", "Indiranagar", "Jayanagar", "HSR Layout"]},
    "Chennai": {"lat": 13.0827, "lon": 80.2707, "areas": ["T. Nagar", "Adyar", "Anna Nagar", "Velachery", "Mylapore"]},
    "Hyderabad": {"lat": 17.3850, "lon": 78.4867, "areas": ["Banjara Hills", "Jubilee Hills", "Madhapur", "Gachibowli", "Secunderabad"]},
    "Pune": {"lat": 18.5204, "lon": 73.8567, "areas": ["Kothrud", "Hinjewadi", "Viman Nagar", "Aundh", "Hadapsar"]},
    "Kolkata": {"lat": 22.5726, "lon": 88.3639, "areas": ["Salt Lake", "Park Street", "New Town", "Ballygunge", "Alipore"]},
}

HOSPITAL_PREFIXES = [
    "Apollo", "Fortis", "Max", "Medanta", "Narayana",
    "Manipal", "Kokilaben", "Lilavati", "Hinduja", "AIIMS",
    "Columbia Asia", "Rainbow", "Care", "Yashoda", "Saifee",
]

HOSPITAL_SUFFIXES = [
    "Hospital", "Medical Centre", "Healthcare", "Multispeciality Hospital",
    "Super Speciality Hospital",
]

SPECIALIZATIONS = [
    "Cardiology", "Dermatology", "Orthopedics", "Pediatrics",
    "Neurology", "Gynecology", "ENT", "Ophthalmology",
    "Psychiatry", "General Medicine", "Gastroenterology",
    "Urology", "Pulmonology", "Oncology",
]

EDUCATION_OPTIONS = [
    "MBBS, MD — AIIMS Delhi",
    "MBBS, MS — CMC Vellore",
    "MBBS, DNB — Manipal University",
    "MBBS, MD — JIPMER Puducherry",
    "MBBS, DM — PGIMER Chandigarh",
    "MBBS, MS — KEM Mumbai",
    "MBBS, MD — Maulana Azad Medical College",
    "MBBS, MCh — NIMHANS Bangalore",
    "MBBS, MD — Grant Medical College",
    "MBBS, DNB — Amrita Institute",
    "MBBS, MD (Gold Medalist) — BHU Varanasi",
    "MBBS, FRCS — Royal College of Surgeons",
]

INSURANCE_PARTNERS = [
    "Star Health", "HDFC ERGO", "ICICI Lombard", "Max Bupa",
    "Bajaj Allianz", "New India Assurance", "Religare", "Tata AIG",
    "SBI General", "Niva Bupa", "Care Health", "ManipalCigna",
]

AVAILABILITY_DAYS = [
    "Mon-Fri", "Mon-Sat", "Mon-Sun", "Tue-Sat",
    "Mon, Wed, Fri", "Tue, Thu, Sat", "All Days",
]

AVAILABILITY_TIMES = [
    "9:00 AM - 1:00 PM",
    "10:00 AM - 2:00 PM",
    "2:00 PM - 6:00 PM",
    "4:00 PM - 8:00 PM",
    "9:00 AM - 5:00 PM",
    "10:00 AM - 4:00 PM",
    "11:00 AM - 7:00 PM",
    "6:00 PM - 9:00 PM",
]


class Command(BaseCommand):
    help = "Seeds the database with realistic fake hospital and doctor data."

    def add_arguments(self, parser):
        parser.add_argument(
            "--flush",
            action="store_true",
            help="Delete all existing Hospital and Doctor records before seeding.",
        )

    def handle(self, *args, **options):
        if options["flush"]:
            Doctor.objects.all().delete()
            Hospital.objects.all().delete()
            self.stdout.write(self.style.WARNING("Flushed existing data."))

        hospitals = self._create_hospitals(12)
        doctors = self._create_doctors(75, hospitals)

        self.stdout.write(
            self.style.SUCCESS(
                f"Created {len(hospitals)} hospitals and {len(doctors)} doctors successfully."
            )
        )

    def _create_hospitals(self, count: int):
        hospitals = []
        used_names = set()

        for _ in range(count):
            city = random.choice(list(CITIES_COORDS.keys()))
            info = CITIES_COORDS[city]

            # Build unique hospital name
            while True:
                name = f"{random.choice(HOSPITAL_PREFIXES)} {random.choice(HOSPITAL_SUFFIXES)}"
                if name not in used_names:
                    used_names.add(name)
                    break

            area = random.choice(info["areas"])

            # Jitter coordinates slightly so each hospital has a unique location
            lat = info["lat"] + random.uniform(-0.05, 0.05)
            lon = info["lon"] + random.uniform(-0.05, 0.05)

            overall_rating = round(random.uniform(3.5, 5.0), 1)

            hospital = Hospital.objects.create(
                hospital_name=name,
                city=city,
                area=area,
                address=fake.address(),
                latitude=round(lat, 6),
                longitude=round(lon, 6),
                distance_km=round(random.uniform(0.5, 25.0), 1),
                bed_count=random.choice([50, 100, 150, 200, 300, 500, 750]),
                icu_beds=random.choice([5, 10, 15, 20, 30, 50]),
                ambulance_available=random.choice([True, True, True, False]),
                pharmacy_available=random.choice([True, True, True, False]),
                diagnostics_available=random.choice([True, True, False]),
                nabh_accredited=random.choice([True, True, False]),
                rating=overall_rating,
                reviews_count=random.randint(50, 1200),
                cleanliness_rating=round(random.uniform(3.0, 5.0), 1),
                staff_rating=round(random.uniform(3.0, 5.0), 1),
                infrastructure_rating=round(random.uniform(3.0, 5.0), 1),
                has_cashless=random.choice([True, True, False]),
                insurance_partners=random.sample(
                    INSURANCE_PARTNERS, k=random.randint(2, 6)
                ),
            )
            hospitals.append(hospital)

        return hospitals

    def _create_doctors(self, count: int, hospitals):
        doctors = []

        for _ in range(count):
            gender = random.choice(["Male", "Female"])
            if gender == "Male":
                first = fake.first_name_male()
            else:
                first = fake.first_name_female()
            last = fake.last_name()
            name = f"{first} {last}"

            experience = random.randint(3, 30)
            age = random.randint(28 + experience - 3, 35 + experience)

            rating = round(random.uniform(3.5, 5.0), 1)

            doctor = Doctor.objects.create(
                name=name,
                gender=gender,
                age=min(age, 65),
                specialization=random.choice(SPECIALIZATIONS),
                experience_years=experience,
                education=random.choice(EDUCATION_OPTIONS),
                hospital=random.choice(hospitals),
                consultation_fee=Decimal(str(random.choice(range(300, 1550, 50)))),
                availability_days=random.choice(AVAILABILITY_DAYS),
                availability_time=random.choice(AVAILABILITY_TIMES),
                teleconsult_available=random.choice([True, True, False]),
                rating=rating,
                reviews_count=random.randint(10, 500),
            )
            doctors.append(doctor)

        return doctors
