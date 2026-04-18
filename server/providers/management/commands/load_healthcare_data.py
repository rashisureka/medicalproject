"""
Management command to load the enriched healthcare dataset into the database.

Usage:
    python manage.py load_healthcare_data
    python manage.py load_healthcare_data --flush   # Clear existing data first
"""
import json
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from providers.models import (
    Hospital,
    Condition,
    Procedure,
    ImplantOption,
    ProcedureCost,
)

DATA_PATH = Path(__file__).resolve().parent.parent.parent.parent / "data" / "enriched_healthcare_data.json"


class Command(BaseCommand):
    help = "Loads the enriched healthcare dataset into the database."

    def add_arguments(self, parser):
        parser.add_argument(
            "--flush",
            action="store_true",
            help="Delete all cost-estimate related records before loading.",
        )
        parser.add_argument(
            "--file",
            type=str,
            default=str(DATA_PATH),
            help="Path to the enriched JSON data file.",
        )

    def handle(self, *args, **options):
        file_path = Path(options["file"])
        if not file_path.exists():
            self.stderr.write(self.style.ERROR(f"File not found: {file_path}"))
            return

        if options["flush"]:
            ProcedureCost.objects.all().delete()
            ImplantOption.objects.all().delete()
            Procedure.objects.all().delete()
            Condition.objects.all().delete()
            # Only delete hospitals that came from the dataset (have hospital_id set)
            Hospital.objects.filter(hospital_id__startswith="HOSP-").delete()
            self.stdout.write(self.style.WARNING("Flushed existing cost-estimate data."))

        self.stdout.write(f"Reading data from {file_path}...")
        with open(file_path, "r", encoding="utf-8") as f:
            records = json.load(f)

        self.stdout.write(f"Processing {len(records)} records...")

        with transaction.atomic():
            hospitals_created = self._load_hospitals(records)
            conditions_created, procedures_created = self._load_conditions_procedures(records)
            implants_created = self._load_implant_options(records)
            costs_created = self._load_procedure_costs(records)

        self.stdout.write(
            self.style.SUCCESS(
                f"\nDone! Created:\n"
                f"  {hospitals_created} hospitals\n"
                f"  {conditions_created} conditions\n"
                f"  {procedures_created} procedures\n"
                f"  {implants_created} implant options\n"
                f"  {costs_created} procedure cost records"
            )
        )

    def _load_hospitals(self, records):
        """Create unique Hospital records from the dataset."""
        seen = {}
        for r in records:
            hid = r["Hospital_ID"]
            if hid in seen:
                continue
            seen[hid] = r

        created = 0
        for hid, r in seen.items():
            # Parse insurance info
            ins = r.get("Insurance_Accepted") or ""
            has_cashless = bool(ins and ins != "null")
            loan = r.get("Loan_Option", "No") == "Yes"

            # Parse insurance partners list
            if ins in ("All Major TPAs",):
                partners = ["Star Health", "HDFC Ergo", "ICICI Lombard", "Max Bupa", "Bajaj Allianz"]
            elif ins:
                partners = [p.strip() for p in ins.split(",") if p.strip()]
            else:
                partners = []

            obj, was_created = Hospital.objects.update_or_create(
                hospital_id=hid,
                defaults={
                    "hospital_name": r["Hospital_Name"],
                    "city": r["City"],
                    "tier": r.get("Tier", "Mid-Tier"),
                    "rating": r.get("Rating", 0),
                    "annual_volume": r.get("Annual_Volume", 0),
                    "insurance_accepted": ins,
                    "insurance_partners": partners,
                    "has_cashless": has_cashless,
                    "loan_available": loan,
                    "nabh_accredited": r.get("Tier") == "Premium",
                    "bed_count": 200 if r.get("Tier") == "Budget" else (350 if r.get("Tier") == "Mid-Tier" else 500),
                    "icu_beds": 10 if r.get("Tier") == "Budget" else (25 if r.get("Tier") == "Mid-Tier" else 40),
                    "ambulance_available": True,
                    "pharmacy_available": True,
                    "diagnostics_available": True,
                },
            )
            if was_created:
                created += 1

        return created

    def _load_conditions_procedures(self, records):
        """Create Condition and Procedure records."""
        # Collect unique condition-procedure mappings
        condition_map = {}  # condition_name -> {icd_10, symptoms, procedures}
        for r in records:
            cond = r["Condition"]
            if cond not in condition_map:
                condition_map[cond] = {
                    "icd_10": r["ICD_10"],
                    "symptoms": set(),
                    "procedures": {},
                }
            condition_map[cond]["symptoms"].add(r["User_Query_Symptoms"])
            
            proc = r["Procedure"]
            if proc not in condition_map[cond]["procedures"]:
                condition_map[cond]["procedures"][proc] = {
                    "snomed": r["SNOMED"],
                    "typical_stay_min": r.get("Typical_Stay_Min", 2),
                    "typical_stay_max": r.get("Typical_Stay_Max", 7),
                    "typical_stay_default": r.get("Typical_Stay_Default", 4),
                    "per_day_excess": r.get("Per_Day_Excess", 5000),
                }

        conditions_created = 0
        procedures_created = 0

        for cond_name, cond_data in condition_map.items():
            cond_obj, created = Condition.objects.update_or_create(
                name=cond_name,
                defaults={
                    "icd_10": cond_data["icd_10"],
                    "symptoms": sorted(list(cond_data["symptoms"])),
                },
            )
            if created:
                conditions_created += 1

            for proc_name, proc_data in cond_data["procedures"].items():
                _, created = Procedure.objects.update_or_create(
                    name=proc_name,
                    condition=cond_obj,
                    defaults={
                        "snomed_code": proc_data["snomed"],
                        "typical_stay_min": proc_data["typical_stay_min"],
                        "typical_stay_max": proc_data["typical_stay_max"],
                        "typical_stay_default": proc_data["typical_stay_default"],
                        "per_day_excess": proc_data["per_day_excess"],
                    },
                )
                if created:
                    procedures_created += 1

        return conditions_created, procedures_created

    def _load_implant_options(self, records):
        """Create ImplantOption records from available_implants in the dataset."""
        # Gather unique implant options per procedure
        proc_implants = {}
        for r in records:
            proc_name = r["Procedure"]
            if proc_name in proc_implants:
                continue
            proc_implants[proc_name] = r.get("Available_Implants", [])

        created = 0
        for proc_name, implants in proc_implants.items():
            try:
                procedure = Procedure.objects.get(name=proc_name)
            except Procedure.DoesNotExist:
                continue

            for idx, imp in enumerate(implants):
                base_cost = imp.get("price_range_min", 0)
                first_base = implants[0].get("price_range_min", 0) if implants else 0
                extra = max(0, base_cost - first_base)

                _, was_created = ImplantOption.objects.update_or_create(
                    procedure=procedure,
                    name=imp["name"],
                    defaults={
                        "price_range_min": imp.get("price_range_min", 0),
                        "price_range_max": imp.get("price_range_max", 0),
                        "extra_cost": extra,
                        "description": imp.get("description", ""),
                    },
                )
                if was_created:
                    created += 1

        return created

    def _load_procedure_costs(self, records):
        """Create ProcedureCost records — the main cost data points."""
        # Pre-fetch hospital and procedure lookups
        hospital_map = {h.hospital_id: h for h in Hospital.objects.all()}
        procedure_map = {p.name: p for p in Procedure.objects.all()}

        costs_to_create = []
        for r in records:
            hospital = hospital_map.get(r["Hospital_ID"])
            procedure = procedure_map.get(r["Procedure"])
            if not hospital or not procedure:
                continue

            costs_to_create.append(
                ProcedureCost(
                    hospital=hospital,
                    procedure=procedure,
                    patient_age=r.get("Patient_Age", 0),
                    patient_gender=r.get("Patient_Gender", ""),
                    comorbidity=r.get("Comorbidity") or "",
                    user_query_symptoms=r.get("User_Query_Symptoms", ""),
                    total_price=r.get("Total_Price", 0),
                    base_price=r.get("Base_Price", 0),
                    confidence_score=r.get("Confidence_Score", 0),
                    room_type=r.get("Room_Type", "General Ward"),
                    room_cost=r.get("Room_Cost", 0),
                    meal_plan=r.get("Meal_Plan", "Standard"),
                    meal_cost=r.get("Meal_Cost", 0),
                    implant_type=r.get("Implant_Type", ""),
                    implant_cost=r.get("Implant_Cost", 0),
                    stay_days=r.get("Stay_Days", 3),
                    line_items=r.get("Line_Items", []),
                )
            )

        ProcedureCost.objects.bulk_create(costs_to_create, batch_size=200)
        return len(costs_to_create)
