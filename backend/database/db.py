import os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DEFAULT_SQLITE_PATH = BASE_DIR / "backend" / "civicnexus.db"

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DEFAULT_SQLITE_PATH.as_posix()}")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args, future=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_database_backend_info() -> dict:
    is_sqlite = DATABASE_URL.startswith("sqlite")
    return {
        "engine": "SQLite (Development Fallback — PostGIS-Compatible Schema)" if is_sqlite else "PostgreSQL / PostGIS",
        "postgis_ready": not is_sqlite,
        "location": str(DEFAULT_SQLITE_PATH.name) if is_sqlite else "Configured Remote/Container DB",
    }

