import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent
OFFICIAL_DIR = BASE_DIR / "data" / "official"


def load_imd_weather_normals() -> dict:
    path = OFFICIAL_DIR / "imd_weather_normals.json"
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

