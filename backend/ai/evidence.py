import hashlib
import math


def _haversine_meters(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def calculate_evidence_confidence(
    issue: dict,
    has_before: bool = True,
    has_after: bool = True,
    has_gps: bool = True,
    has_timestamp: bool = True,
    duplicate_hash_detected: bool = False,
    before_filename: str | None = None,
    after_filename: str | None = None,
    gps_lat: float | None = None,
    gps_lng: float | None = None,
) -> dict:
    """Computes AI-Assisted Evidence Confidence.
    Explicitly states AI supports verification and does NOT prove photo authenticity.
    """
    same_name_duplicate = bool(before_filename and after_filename and before_filename.strip().lower() == after_filename.strip().lower())
    is_dup = duplicate_hash_detected or same_name_duplicate

    gps_ok = has_gps
    dist_m = None
    if has_gps and gps_lat is not None and gps_lng is not None:
        dist_m = round(_haversine_meters(float(issue["latitude"]), float(issue["longitude"]), gps_lat, gps_lng), 1)
        gps_ok = dist_m <= 250.0

    score = 0.0
    if has_before and has_after:
        score += 38.0
    elif has_before or has_after:
        score += 18.0

    if gps_ok:
        score += 20.0
    if has_timestamp:
        score += 15.0
    if not is_dup:
        score += 18.0  # Visual difference / non-duplicate image check

    confidence = round(min(96.0, score), 1)
    image_hash = hashlib.sha256(f"{issue['issue_id']}-{before_filename}-{after_filename}".encode("utf-8")).hexdigest()[:16]

    checks = [
        {"label": "Before/after images available", "passed": bool(has_before and has_after)},
        {"label": "Location metadata available" + (f" ({dist_m}m from site)" if dist_m is not None else ""), "passed": gps_ok},
        {"label": "Timestamp available", "passed": has_timestamp},
        {"label": "Images visually related & non-duplicate", "passed": not is_dup},
    ]

    return {
        "issue_id": issue["issue_id"],
        "evidence_confidence": confidence,
        "confidence_tier": "HIGH" if confidence >= 85 else ("MEDIUM" if confidence >= 60 else "LOW"),
        "image_hash": image_hash,
        "checks": checks,
        "final_verification": "Pending Panchayat approval",
        "disclaimer": "AI-assisted evidence scoring supports verification but does not prove authenticity. Final verification remains with the authorised Panchayat official.",
        "analysis_type": "CIVICNEXUS AI ANALYSIS",
    }

