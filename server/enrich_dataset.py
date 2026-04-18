"""
Enriches the healthcare dataset with line-item cost breakdowns,
room types, implant types, meal plans, and stay durations
to match the frontend cost-estimate feature requirements.
"""
import json
import random
import math
from pathlib import Path

random.seed(42)

DATA_PATH = Path(__file__).parent / "data" / "perfect_healthcare_data_1000.json"
OUTPUT_PATH = Path(__file__).parent / "data" / "enriched_healthcare_data.json"

# --- Frontend-aligned configuration ---

ROOM_TYPES = ["General Ward", "Semi-Private", "Private Suite", "Deluxe Suite"]
ROOM_COST_RANGE = {
    "General Ward": (0, 0),
    "Semi-Private": (8000, 15000),
    "Private Suite": (20000, 35000),
    "Deluxe Suite": (35000, 55000),
}

MEAL_PLANS = ["Standard", "Vegetarian Special", "Dietician-Managed"]
MEAL_COST_RANGE = {
    "Standard": (0, 0),
    "Vegetarian Special": (1500, 3500),
    "Dietician-Managed": (4000, 7000),
}

# Procedure-specific implant/device options
IMPLANT_OPTIONS = {
    "Angioplasty": {
        "types": ["Bare Metal Stent", "Drug-Eluting Stent", "Biodegradable Stent"],
        "cost_ranges": {
            "Bare Metal Stent": (25000, 42000),
            "Drug-Eluting Stent": (45000, 68000),
            "Biodegradable Stent": (60000, 85000),
        },
        "descriptions": {
            "Bare Metal Stent": "Standard durable option",
            "Drug-Eluting Stent": "Lower restenosis risk",
            "Biodegradable Stent": "Absorbable advanced option",
        },
    },
    "CABG": {
        "types": ["Standard Graft", "Arterial Graft", "Minimally Invasive"],
        "cost_ranges": {
            "Standard Graft": (0, 0),
            "Arterial Graft": (30000, 50000),
            "Minimally Invasive": (60000, 90000),
        },
        "descriptions": {
            "Standard Graft": "Conventional CABG technique",
            "Arterial Graft": "Better long-term patency",
            "Minimally Invasive": "Smaller incision, faster recovery",
        },
    },
    "Phacoemulsification": {
        "types": ["Monofocal IOL", "Multifocal IOL", "Toric IOL"],
        "cost_ranges": {
            "Monofocal IOL": (8000, 15000),
            "Multifocal IOL": (25000, 45000),
            "Toric IOL": (35000, 60000),
        },
        "descriptions": {
            "Monofocal IOL": "Standard single-focus lens",
            "Multifocal IOL": "Multiple focal points, reduces glasses dependency",
            "Toric IOL": "Corrects astigmatism",
        },
    },
    "Knee Replacement": {
        "types": ["Standard Implant", "High-Flex Implant", "Customised 3D Implant"],
        "cost_ranges": {
            "Standard Implant": (50000, 80000),
            "High-Flex Implant": (80000, 120000),
            "Customised 3D Implant": (120000, 180000),
        },
        "descriptions": {
            "Standard Implant": "Proven durable design",
            "High-Flex Implant": "Better range of motion",
            "Customised 3D Implant": "Patient-specific 3D-printed implant",
        },
    },
}

# Procedure-specific stay day ranges
STAY_RANGES = {
    "Angioplasty": {"min": 2, "max": 6, "typical": 4},
    "CABG": {"min": 5, "max": 14, "typical": 8},
    "Phacoemulsification": {"min": 1, "max": 3, "typical": 1},
    "Knee Replacement": {"min": 4, "max": 10, "typical": 6},
}

# Per-day excess cost for extended stay
PER_DAY_EXCESS = {
    "Angioplasty": 6000,
    "CABG": 8000,
    "Phacoemulsification": 3000,
    "Knee Replacement": 5000,
}

# Line item breakdown ratios (approximate % of total price)
LINE_ITEM_RATIOS = {
    "Angioplasty": [
        ("Surgeon Fee", 0.25, 0.30),
        ("Hospital Stay", 0.15, 0.25),
        ("Stent & Consumables", 0.20, 0.30),
        ("ICU Charges", 0.08, 0.15),
        ("Pharmacy & Diagnostics", 0.06, 0.10),
    ],
    "CABG": [
        ("Surgeon Fee", 0.20, 0.25),
        ("Hospital Stay", 0.15, 0.22),
        ("OT & Anesthesia", 0.12, 0.18),
        ("ICU Charges", 0.15, 0.22),
        ("Pharmacy & Blood Bank", 0.08, 0.12),
    ],
    "Phacoemulsification": [
        ("Surgeon Fee", 0.30, 0.40),
        ("IOL / Lens", 0.20, 0.35),
        ("OT Charges", 0.10, 0.18),
        ("Medications", 0.05, 0.10),
        ("Diagnostics & Follow-up", 0.05, 0.08),
    ],
    "Knee Replacement": [
        ("Surgeon Fee", 0.18, 0.25),
        ("Implant Cost", 0.30, 0.45),
        ("Hospital Stay", 0.12, 0.18),
        ("OT & Anesthesia", 0.08, 0.12),
        ("Physiotherapy & Meds", 0.05, 0.10),
    ],
}

LINE_ITEM_ICONS = {
    "Surgeon Fee": "healing",
    "Hospital Stay": "bed",
    "Stent & Consumables": "monitor_heart",
    "ICU Charges": "emergency",
    "Pharmacy & Diagnostics": "medication",
    "OT & Anesthesia": "emergency",
    "Pharmacy & Blood Bank": "medication",
    "IOL / Lens": "visibility",
    "OT Charges": "emergency",
    "Medications": "medication",
    "Diagnostics & Follow-up": "biotech",
    "Implant Cost": "settings_accessibility",
    "Physiotherapy & Meds": "medication",
}


def generate_line_items(procedure: str, total_price: float) -> list:
    """Generate realistic cost line-item breakdowns."""
    ratios = LINE_ITEM_RATIOS.get(procedure, LINE_ITEM_RATIOS["Angioplasty"])
    items = []
    for label, r_min, r_max in ratios:
        ratio = random.uniform(r_min, r_max)
        cost = int(total_price * ratio)
        # Create a range around the cost
        low = int(cost * 0.85)
        high = int(cost * 1.15)
        # Round to nearest 500
        low = round(low / 500) * 500
        high = round(high / 500) * 500
        items.append({
            "label": label,
            "cost": cost,
            "range_min": low,
            "range_max": high,
            "icon": LINE_ITEM_ICONS.get(label, "receipt"),
        })
    return items


def enrich_record(record: dict) -> dict:
    """Enrich a single dataset record with frontend-aligned fields."""
    procedure = record["Procedure"]
    total_price = record["Total_Price"]

    # Assign room type (weighted: more general ward and semi-private)
    room_type = random.choices(
        ROOM_TYPES, weights=[40, 30, 20, 10], k=1
    )[0]
    room_extra = random.randint(*ROOM_COST_RANGE[room_type]) if ROOM_COST_RANGE[room_type][1] > 0 else 0

    # Assign meal plan
    meal_plan = random.choices(
        MEAL_PLANS, weights=[50, 30, 20], k=1
    )[0]
    meal_extra = random.randint(*MEAL_COST_RANGE[meal_plan]) if MEAL_COST_RANGE[meal_plan][1] > 0 else 0

    # Assign implant/device
    implant_config = IMPLANT_OPTIONS.get(procedure, IMPLANT_OPTIONS["Angioplasty"])
    implant_type = random.choices(
        implant_config["types"], weights=[50, 35, 15], k=1
    )[0]
    implant_range = implant_config["cost_ranges"][implant_type]
    implant_cost = random.randint(*implant_range) if implant_range[1] > 0 else 0

    # Assign stay duration
    stay_config = STAY_RANGES.get(procedure, STAY_RANGES["Angioplasty"])
    stay_days = random.randint(stay_config["min"], stay_config["max"])

    # Compute base price (total_price minus the add-ons gives us the core procedure cost)
    base_price = max(int(total_price * 0.7), total_price - room_extra - meal_extra - implant_cost)
    # Ensure base_price is reasonable
    base_price = max(base_price, 15000)

    # Generate line items from base price
    line_items = generate_line_items(procedure, base_price)

    # Enrich the record
    record["Room_Type"] = room_type
    record["Room_Cost"] = room_extra
    record["Meal_Plan"] = meal_plan
    record["Meal_Cost"] = meal_extra
    record["Implant_Type"] = implant_type
    record["Implant_Cost"] = implant_cost
    record["Implant_Description"] = implant_config["descriptions"][implant_type]
    record["Stay_Days"] = stay_days
    record["Base_Price"] = base_price
    record["Per_Day_Excess"] = PER_DAY_EXCESS.get(procedure, 5000)
    record["Typical_Stay_Min"] = stay_config["min"]
    record["Typical_Stay_Max"] = stay_config["max"]
    record["Typical_Stay_Default"] = stay_config["typical"]
    record["Line_Items"] = line_items

    # Available implant options for this procedure (for the UI)
    record["Available_Implants"] = [
        {
            "name": t,
            "price_range_min": implant_config["cost_ranges"][t][0],
            "price_range_max": implant_config["cost_ranges"][t][1],
            "description": implant_config["descriptions"][t],
        }
        for t in implant_config["types"]
    ]

    return record


def main():
    print(f"Reading dataset from {DATA_PATH}...")
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    print(f"Enriching {len(data)} records...")
    enriched = [enrich_record(r) for r in data]

    print(f"Writing enriched dataset to {OUTPUT_PATH}...")
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(enriched, f, indent=2, ensure_ascii=False)

    # Print summary
    procedures = set(r["Procedure"] for r in enriched)
    hospitals = set(r["Hospital_ID"] for r in enriched)
    cities = set(r["City"] for r in enriched)
    print(f"\nDone! Summary:")
    print(f"  Records: {len(enriched)}")
    print(f"  Procedures: {procedures}")
    print(f"  Hospitals: {len(hospitals)}")
    print(f"  Cities: {cities}")


if __name__ == "__main__":
    main()
