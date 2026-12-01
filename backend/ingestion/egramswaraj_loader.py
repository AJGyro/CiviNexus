import csv
import io
import json
from datetime import date
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent
OFFICIAL_DIR = BASE_DIR / "data" / "official"


def load_egramswaraj_works() -> list[dict]:
    path = OFFICIAL_DIR / "egramswaraj_works_reference.json"
    with open(path, "r", encoding="utf-8") as f:
        rows = json.load(f)
    today = date.today().isoformat()
    for row in rows:
        row.setdefault("collection_date", today)
    return rows


def parse_egramswaraj_csv(csv_text: str, panchayat_id: str = "gp-moulivakkam") -> list[dict]:
    """Allows Panchayat officers to upload real exported CSV files from eGramSwaraj GPDP reports."""
    reader = csv.DictReader(io.StringIO(csv_text))
    today = date.today().isoformat()
    imported = []
    for idx, row in enumerate(reader, start=1):
        work_id = row.get("Work Code") or row.get("work_id") or f"EGS-CSV-{idx:04d}"
        work_name = row.get("Work Name") or row.get("work_name") or "Imported GPDP Work"
        category = row.get("Category") or row.get("Focus Area") or "Infrastructure"
        location = row.get("Location") or row.get("Asset Location") or "Village Panchayat Area"
        fy = row.get("Financial Year") or row.get("financial_year") or "2025-2026"
        raw_val = row.get("Estimated Cost") or row.get("estimated_value_inr")
        try:
            est_val = float(str(raw_val).replace(",", "").strip()) if raw_val else None
        except ValueError:
            est_val = None

        status_raw = (row.get("Status") or row.get("Work Status") or "Unknown").strip()
        allowed = {"Tender", "Approved", "In Progress", "Completed", "Unknown"}
        status = status_raw if status_raw in allowed else "Unknown"

        imported.append({
            "work_id": str(work_id),
            "panchayat_id": panchayat_id,
            "work_name": str(work_name),
            "category": str(category),
            "location": str(location),
            "financial_year": str(fy),
            "estimated_value_inr": est_val,
            "funding_source": row.get("Scheme") or row.get("funding_source") or "eGramSwaraj GPDP",
            "status": status,
            "source_name": "eGramSwaraj Official CSV Upload",
            "source_url": "https://egramswaraj.gov.in/",
            "source_date": today,
            "collection_date": today,
            "data_type": "official",
            "verification_status": "official_csv_imported",
        })
    return imported

