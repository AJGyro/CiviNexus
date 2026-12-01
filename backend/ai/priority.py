WEIGHTS = {
    "severity": 0.25,
    "people_affected": 0.20,
    "vulnerability": 0.15,
    "safety_risk": 0.15,
    "recurrence": 0.10,
    "days_pending": 0.10,
    "frequency": 0.05,
}


def priority_band(score: float) -> str:
    if score >= 81:
        return "CRITICAL"
    if score >= 61:
        return "HIGH"
    if score >= 31:
        return "MEDIUM"
    return "LOW"


def calculate_priority(
    severity: float,
    people_affected: float,
    vulnerability: float,
    safety_risk: float,
    recurrence: float = 0.3,
    days_pending: int = 1,
    frequency: float = 0.3,
) -> dict:
    """Explainable weighted priority score (0 to 100) using exact Section 10 formula."""
    norm_sev = min(1.0, max(0.0, float(severity)))
    norm_ppl = min(1.0, max(0.0, float(people_affected)))
    norm_vul = min(1.0, max(0.0, float(vulnerability)))
    norm_safe = min(1.0, max(0.0, float(safety_risk)))
    norm_rec = min(1.0, max(0.0, float(recurrence)))
    norm_days = min(1.0, max(0.0, float(days_pending) / 30.0))
    norm_freq = min(1.0, max(0.0, float(frequency)))

    weighted = (
        WEIGHTS["severity"] * norm_sev
        + WEIGHTS["people_affected"] * norm_ppl
        + WEIGHTS["vulnerability"] * norm_vul
        + WEIGHTS["safety_risk"] * norm_safe
        + WEIGHTS["recurrence"] * norm_rec
        + WEIGHTS["days_pending"] * norm_days
        + WEIGHTS["frequency"] * norm_freq
    )
    score = round(100.0 * weighted, 1)
    band = priority_band(score)

    return {
        "score": score,
        "band": band,
        "explanation": {
            "Severity": round(norm_sev * 100),
            "People affected": round(norm_ppl * 100),
            "Vulnerability": round(norm_vul * 100),
            "Safety risk": round(norm_safe * 100),
            "Recurrence": round(norm_rec * 100),
            "Pending duration": round(norm_days * 100),
            "Frequency": round(norm_freq * 100),
        },
        "disclaimer": "This is a CIVICNEXUS prototype scoring model and is not an official government priority classification.",
        "analysis_type": "CIVICNEXUS AI ANALYSIS",
    }

