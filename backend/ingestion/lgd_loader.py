import json
import math
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent
OFFICIAL_DIR = BASE_DIR / "data" / "official"


def load_lgd_panchayats() -> list[dict]:
    path = OFFICIAL_DIR / "lgd_panchayats.json"
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def build_ward_boundaries(panchayat: dict) -> list[dict]:
    """Generate 9 non-overlapping spatial ward zones around the official Panchayat centroid.
    Marked explicitly as prototype_modelled because Gram Manchitra ward shapefiles are restricted local assets.
    """
    lat0 = panchayat["center_lat"]
    lng0 = panchayat["center_lng"]
    ward_count = int(panchayat.get("ward_count") or 9)

    wards = []
    # Grid / radial 3x3 layout around village center (~0.012 deg ~ 1.3 km span)
    offsets = [
        (-0.006, -0.006), (-0.006, 0.0), (-0.006, 0.006),
        (0.0, -0.006),    (0.0, 0.0),    (0.0, 0.006),
        (0.006, -0.006),  (0.006, 0.0),  (0.006, 0.006),
    ]
    zone_names = [
        "South-West", "South-Central", "South-East",
        "Central-West", "Central School & Bazaar", "Central-East",
        "North-West", "North-Central", "North-East",
    ]
    half = 0.0028

    for idx in range(ward_count):
        dlat, dlng = offsets[idx % len(offsets)]
        if idx >= len(offsets):
            angle = (idx / ward_count) * 2 * math.pi
            dlat = 0.009 * math.sin(angle)
            dlng = 0.009 * math.cos(angle)

        clat = round(lat0 + dlat, 6)
        clng = round(lng0 + dlng, 6)
        polygon = [
            [round(clat - half, 6), round(clng - half, 6)],
            [round(clat - half, 6), round(clng + half, 6)],
            [round(clat + half, 6), round(clng + half, 6)],
            [round(clat + half, 6), round(clng - half, 6)],
        ]
        ward_num = idx + 1
        zone = zone_names[idx] if idx < len(zone_names) else f"Sector {ward_num}"
        wards.append({
            "id": f"{panchayat['id']}-w{ward_num}",
            "panchayat_id": panchayat["id"],
            "ward_number": ward_num,
            "name": f"Ward {ward_num} ({zone})",
            "center_lat": clat,
            "center_lng": clng,
            "boundary_geojson": {
                "type": "Polygon",
                "coordinates": [[ [p[1], p[0]] for p in polygon + [polygon[0]] ]],
                "leaflet_latlngs": polygon,
            },
            "data_type": "prototype_modelled",
        })
    return wards

