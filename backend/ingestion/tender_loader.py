from backend.ingestion.egramswaraj_loader import load_egramswaraj_works


def load_tender_records() -> list[dict]:
    """Filters public tender records while strictly preserving Tender != Completed Work distinction."""
    works = load_egramswaraj_works()
    return [w for w in works if w.get("status") == "Tender" or "Tender" in w.get("source_name", "")]

