import json
import random
from datetime import date, timedelta
from pathlib import Path

from backend.ingestion.lgd_loader import load_lgd_panchayats, build_ward_boundaries

BASE_DIR = Path(__file__).resolve().parent.parent.parent
SYNTHETIC_DIR = BASE_DIR / "data" / "synthetic"

# Rich multilingual problem templates (English, Tamil, Hindi) with realistic category & geographic biases
ISSUE_BLUEPRINTS = [
    # Drainage (heavy cluster in Ward 3 near school/channel, spikes during Oct-Nov monsoon)
    {"cat": "Drainage", "lang": "en", "ward_bias": [3, 3, 3, 1, 5], "sev": (0.72, 0.94), "safe": (0.68, 0.92), "season": "monsoon",
     "texts": [
         "Blocked drainage near government school causing foul water stagnation",
         "Sewage overflow from storm water drain onto main road",
         "Open drain clogged with plastic waste causing mosquito breeding",
         "Broken drainage slab near school entrance lane",
         "Rainwater runoff backing into residential street due to silted culvert",
     ]},
    {"cat": "Drainage", "lang": "ta", "ward_bias": [3, 3, 1], "sev": (0.78, 0.92), "safe": (0.75, 0.90), "season": "monsoon",
     "texts": [
         "மழை வந்ததும் பள்ளி அருகே தண்ணீர் தேங்கி நிற்கிறது",
         "கழிவுநீர் கால்வாய் அடைப்பால் தெருவில் நீர் தேக்கம்",
     ]},
    # Water (clusters in Ward 1 & Ward 4, rises in summer months)
    {"cat": "Water", "lang": "en", "ward_bias": [1, 1, 4, 6], "sev": (0.70, 0.95), "safe": (0.65, 0.90), "season": "summer",
     "texts": [
         "Contaminated yellowish drinking water supplied from public street tap",
         "No piped drinking water supply in cross street for three days",
         "Leaking main distribution pipe near overhead water tank",
         "Low water pressure in morning household supply",
         "Hand pump borewell out of order near colony junction",
     ]},
    {"cat": "Water", "lang": "ta", "ward_bias": [1, 4], "sev": (0.75, 0.90), "safe": (0.70, 0.88), "season": "summer",
     "texts": [
         "குடிநீர் குழாயில் கலங்கலான நீர் வருகிறது",
         "தெரு குழாயில் மூன்று நாட்களாக குடிநீர் வரவில்லை",
     ]},
    # Roads (clusters in Ward 5 & Ward 2)
    {"cat": "Roads", "lang": "en", "ward_bias": [5, 5, 2, 7], "sev": (0.50, 0.82), "safe": (0.55, 0.85), "season": "monsoon",
     "texts": [
         "Deep potholes on main village approach road risking two-wheeler accidents",
         "Road edge eroded after heavy rain near bus stop",
         "Speed breaker warning markings faded near primary school crossing",
         "Waterlogged unpaved residential lane needs gravel and side drain",
     ]},
    {"cat": "Roads", "lang": "hi", "ward_bias": [5, 2], "sev": (0.55, 0.78), "safe": (0.60, 0.80), "season": "all",
     "texts": [
         "मुख्य सड़क पर बड़े गड्ढे हैं जिससे दुर्घटना का खतरा है",
     ]},
    # Street Lighting (distributed across residential areas, Ward 2 high)
    {"cat": "Street Lighting", "lang": "en", "ward_bias": [2, 2, 4, 6, 8], "sev": (0.38, 0.70), "safe": (0.55, 0.82), "season": "all",
     "texts": [
         "Multiple LED street lights not working along colony road",
         "Dark stretch near highway connector causing night safety concern",
         "Street light pole timer switch malfunctioning",
         "Flickering street lamp near community bus shelter",
     ]},
    # Sanitation & Waste
    {"cat": "Sanitation", "lang": "en", "ward_bias": [3, 6, 8], "sev": (0.55, 0.84), "safe": (0.50, 0.78), "season": "all",
     "texts": [
         "Public toilet water connection damaged and needs sanitation maintenance",
         "Unhygienic stagnant waste water near vegetable market stalls",
     ]},
    {"cat": "Waste", "lang": "en", "ward_bias": [3, 5, 6, 9], "sev": (0.48, 0.76), "safe": (0.45, 0.72), "season": "all",
     "texts": [
         "Door-to-door garbage collection missed for four days",
         "Overflowing community dustbin near ration shop",
         "Open dumping of mixed household waste on vacant plot",
     ]},
    # Public Safety / Infrastructure
    {"cat": "Public Safety", "lang": "en", "ward_bias": [2, 7, 9], "sev": (0.65, 0.92), "safe": (0.72, 0.95), "season": "all",
     "texts": [
         "Leaning overhead electric pole near canal crossing",
         "Overgrown tree branch touching live street distribution wire",
     ]},
    {"cat": "Infrastructure", "lang": "en", "ward_bias": [4, 7, 9], "sev": (0.42, 0.72), "safe": (0.35, 0.60), "season": "all",
     "texts": [
         "Community hall roof leaking during rain",
         "Public bus shelter bench damaged and requires repair",
     ]},
    # Education / Health / Welfare / Livelihood (Support-track candidates)
    {"cat": "Education", "lang": "en", "ward_bias": [4, 4, 8], "sev": (0.45, 0.72), "safe": (0.20, 0.45), "season": "all",
     "texts": [
         "First-generation student requires educational scholarship and textbook support",
         "Government school classroom roof seepage needs urgent repair",
         "Evening study centre needs science learning kits and library books",
     ]},
    {"cat": "Health", "lang": "en", "ward_bias": [1, 8], "sev": (0.60, 0.85), "safe": (0.55, 0.80), "season": "monsoon",
     "texts": [
         "Mosquito fogging requested near sub-centre after stagnation",
         "Maternal health outreach camp requested for remote habitation",
     ]},
    {"cat": "Welfare", "lang": "en", "ward_bias": [4, 8, 9], "sev": (0.48, 0.72), "safe": (0.22, 0.45), "season": "all",
     "texts": [
         "Elderly widow pension documentation assistance requested",
         "Women self-help group seeks tailoring livelihood tool support",
     ]},
    {"cat": "Livelihood", "lang": "en", "ward_bias": [5, 9], "sev": (0.40, 0.65), "safe": (0.18, 0.35), "season": "all",
     "texts": [
         "Youth digital skill training batch requested at Panchayat knowledge centre",
         "Small farmers request irrigation canal silt clearance support",
     ]},
]

STATUS_CHOICES = ["Pending", "In Progress", "Under Review", "Resolved"]


def generate_synthetic_issues(total_per_panchayat: int = 190, seed_val: int = 2026) -> list[dict]:
    """Generate 380 deterministic synthetic complaints (190 Moulivakkam + 190 Salamangalam).
    Strictly tagged data_type='synthetic'.
    """
    rng = random.Random(seed_val)
    panchayats = load_lgd_panchayats()
    ref_today = date(2026, 11, 30)
    all_issues: list[dict] = []
    counter = 1

    for gp in panchayats:
        wards = build_ward_boundaries(gp)
        ward_map = {w["ward_number"]: w for w in wards}

        # Guarantee an explicit anchor Ward 3 drainage cluster & Ward 4 education case for Moulivakkam
        if gp["id"] == "gp-moulivakkam":
            w3 = ward_map[3]
            for j in range(7):
                rep_date = ref_today - timedelta(days=4 + j * 14)
                all_issues.append({
                    "issue_id": f"CNX-{counter:04d}",
                    "panchayat_id": gp["id"],
                    "ward_id": w3["id"],
                    "ward_label": "Ward 3",
                    "category": "Drainage",
                    "description": (
                        "Blocked drainage near government school causing overflow"
                        if j == 0
                        else "Recurring storm water drain blockage near government school lane"
                    ),
                    "language": "en",
                    "location_text": "Near Government High School, Ward 3",
                    "latitude": round(w3["center_lat"] + rng.uniform(-0.00035, 0.00035), 6),
                    "longitude": round(w3["center_lng"] + rng.uniform(-0.00035, 0.00035), 6),
                    "reported_date": rep_date.isoformat(),
                    "severity": round(0.86 if j == 0 else rng.uniform(0.76, 0.88), 2),
                    "people_affected": round(rng.uniform(0.75, 0.90), 2),
                    "vulnerability": round(rng.uniform(0.78, 0.90), 2),
                    "safety_risk": round(rng.uniform(0.82, 0.92), 2),
                    "status": "In Progress" if j == 0 else ("Resolved" if j >= 4 else "Pending"),
                    "days_pending": 6 + j * 10 if j < 4 else 0,
                    "is_sensitive": False,
                    "data_type": "synthetic",
                })
                counter += 1

            w4 = ward_map[4]
            all_issues.append({
                "issue_id": f"CNX-{counter:04d}",
                "panchayat_id": gp["id"],
                "ward_id": w4["id"],
                "ward_label": "Ward 4",
                "category": "Education",
                "description": "Student requires educational assistance and scholarship materials",
                "language": "en",
                "location_text": "Ward 4 Library Approach",
                "latitude": round(w4["center_lat"] + 0.0002, 6),
                "longitude": round(w4["center_lng"] - 0.0002, 6),
                "reported_date": (ref_today - timedelta(days=12)).isoformat(),
                "severity": 0.62,
                "people_affected": 0.45,
                "vulnerability": 0.90,
                "safety_risk": 0.25,
                "status": "Under Review",
                "days_pending": 12,
                "is_sensitive": True,
                "data_type": "synthetic",
            })
            counter += 1

        while len([x for x in all_issues if x["panchayat_id"] == gp["id"]]) < total_per_panchayat:
            bp = rng.choice(ISSUE_BLUEPRINTS)
            ward_num = rng.choice(bp["ward_bias"])
            ward = ward_map[ward_num]
            text = rng.choice(bp["texts"])

            # Seasonal date distribution
            if bp["season"] == "monsoon" and rng.random() < 0.72:
                days_ago = rng.randint(1, 58)  # Oct-Nov NE monsoon peak
            elif bp["season"] == "summer" and rng.random() < 0.55:
                days_ago = rng.randint(145, 225)
            else:
                days_ago = rng.randint(1, 210)

            rep_date = ref_today - timedelta(days=days_ago)

            if days_ago > 60:
                status = "Resolved" if rng.random() < 0.85 else "In Progress"
            else:
                status = rng.choices(STATUS_CHOICES, weights=[0.32, 0.24, 0.16, 0.28], k=1)[0]

            days_pending = 0 if status == "Resolved" else min(45, days_ago)
            spread = 0.0005 if ward_num in (1, 3, 5) and bp["cat"] in ("Drainage", "Water") else 0.0018

            all_issues.append({
                "issue_id": f"CNX-{counter:04d}",
                "panchayat_id": gp["id"],
                "ward_id": ward["id"],
                "ward_label": f"Ward {ward_num}",
                "category": bp["cat"],
                "description": text,
                "language": bp["lang"],
                "location_text": f"{ward['name']}, {gp['name']}",
                "latitude": round(ward["center_lat"] + rng.uniform(-spread, spread), 6),
                "longitude": round(ward["center_lng"] + rng.uniform(-spread, spread), 6),
                "reported_date": rep_date.isoformat(),
                "severity": round(rng.uniform(*bp["sev"]), 2),
                "people_affected": round(rng.uniform(0.42, 0.90), 2),
                "vulnerability": round(rng.uniform(0.35, 0.88), 2),
                "safety_risk": round(rng.uniform(*bp["safe"]), 2),
                "status": status,
                "days_pending": days_pending,
                "is_sensitive": bp["cat"] in ("Education", "Welfare", "Health"),
                "data_type": "synthetic",
            })
            counter += 1

    SYNTHETIC_DIR.mkdir(parents=True, exist_ok=True)
    out_path = SYNTHETIC_DIR / "synthetic_issues.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(all_issues, f, ensure_ascii=False, indent=2)

    return all_issues

