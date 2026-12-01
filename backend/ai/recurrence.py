from datetime import datetime
import numpy as np
from sklearn.cluster import DBSCAN

EARTH_RADIUS_METERS = 6371000.0


def detect_recurring_problems(issues: list[dict], eps_meters: float = 160.0, min_samples: int = 3) -> list[dict]:
    """Detects recurring local clusters per (panchayat, category) using scikit-learn DBSCAN haversine distance."""
    grouped: dict[tuple[str, str], list[dict]] = {}
    for issue in issues:
        key = (issue["panchayat_id"], issue["category"])
        grouped.setdefault(key, []).append(issue)

    clusters: list[dict] = []
    cluster_idx = 1

    for (panchayat_id, category), items in grouped.items():
        if len(items) < min_samples:
            continue

        coords_rad = np.radians([[float(i["latitude"]), float(i["longitude"])] for i in items])
        eps_rad = eps_meters / EARTH_RADIUS_METERS

        db = DBSCAN(eps=eps_rad, min_samples=min_samples, metric="haversine").fit(coords_rad)
        labels = db.labels_

        for lbl in sorted(set(labels)):
            if lbl == -1:
                continue
            members = [items[idx] for idx, lab in enumerate(labels) if lab == lbl]
            if len(members) < min_samples:
                continue

            # Dominant ward
            ward_counts: dict[str, int] = {}
            for m in members:
                ward_counts[m["ward_label"]] = ward_counts.get(m["ward_label"], 0) + 1
            dominant_ward = max(ward_counts.items(), key=lambda x: x[1])[0]

            dates = sorted(m["reported_date"] for m in members)
            first_dt = datetime.fromisoformat(dates[0])
            last_dt = datetime.fromisoformat(dates[-1])
            span_days = max(1, (last_dt - first_dt).days)

            avg_score = round(sum(float(m.get("priority_score", 60.0)) for m in members) / len(members), 1)
            cent_lat = round(sum(float(m["latitude"]) for m in members) / len(members), 6)
            cent_lng = round(sum(float(m["longitude"]) for m in members) / len(members), 6)

            rec_level = "HIGH" if len(members) >= 6 or avg_score >= 75 else ("MEDIUM" if len(members) >= 4 else "LOW")

            action_map = {
                "Drainage": "Schedule preventive desilting, grate cleaning, and school-zone drainage audit before heavy rainfall.",
                "Water": "Inspect distribution pipeline pressure, valve leaks, and water quality testing.",
                "Roads": "Prioritize permanent side-drain shoulder stabilization before patching potholes.",
                "Street Lighting": "Audit feeder circuit timer and replace failing pole fixtures.",
                "Waste": "Increase collection route frequency and install covered twin-bin stations.",
                "Sanitation": "Restore public facility water supply and schedule daily sanitation checks.",
            }

            clusters.append({
                "cluster_id": f"CL-{cluster_idx:03d}",
                "panchayat_id": panchayat_id,
                "ward_label": dominant_ward,
                "category": category,
                "title": f"Recurring {category} Issue — {dominant_ward}",
                "report_count": len(members),
                "avg_priority_score": avg_score,
                "recurrence_level": rec_level,
                "centroid_lat": cent_lat,
                "centroid_lng": cent_lng,
                "radius_meters": eps_meters,
                "span_days": span_days,
                "first_reported": dates[0],
                "last_reported": dates[-1],
                "issue_ids": [m["issue_id"] for m in members],
                "recommended_action": action_map.get(category, f"Conduct preventive field inspection for recurring {category.lower()} reports."),
                "analysis_type": "CIVICNEXUS AI ANALYSIS",
            })
            cluster_idx += 1

    clusters.sort(key=lambda c: (c["recurrence_level"] == "HIGH", c["report_count"], c["avg_priority_score"]), reverse=True)
    return clusters

