import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.database.db import Base, engine, SessionLocal
from backend.models import orm  # noqa: F401
from backend.services.seed_service import seed_all_data

if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        result = seed_all_data(db, force_reset=True)
        print("Database seeded:", result)
    finally:
        db.close()

