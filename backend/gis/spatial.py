def risk_color(score: float) -> str:
    if score >= 81:
        return "RED"
    if score >= 61:
        return "ORANGE"
    if score >= 31:
        return "YELLOW"
    return "GREEN"


def generate_hotspots(panchayat: dict, wards: list[dict], issues: list[dict], clusters: list[dict], works: list[dict]) -> dict:
    """Generates multi-layer GIS payload for Leaflet/OpenStreetMap visualization."""
    ward_stats = []
    hotspots = []

    for w in wards:
        ward_name = f"Ward {w['ward_number']}"
        w_issues = [i for i in issues if i["ward_label"] == ward_name]
        if not w_issues:
            ward_stats.append({
                "ward_id": w["id"],
                "ward_number": w["ward_number"],
                "name": w["name"],
                "center_lat": w["center_lat"],
                "center_lng": w["center_lng"],
                "boundary_geojson": w["boundary_geojson"],
                "issue_count": 0,
                "avg_priority": 0,
                "color_tier": "GREEN",
            })
            continue

        avg_p = round(sum(float(i.get("priority_score", 50.0)) for i in w_issues) / len(w_issues), 1)
        max_p = round(max(float(i.get("priority_score", 50.0)) for i in w_issues), 1)

        cat_counts: dict[str, int] = {}
        for i in w_issues:
            cat_counts[i["category"]] = cat_counts.get(i["category"], 0) + 1
        top_cat = max(cat_counts.items(), key=lambda x: x[1])[0]

        tier = risk_color(max(avg_p, min(95.0, avg_p + len(w_issues) * 0.45)))
        ward_stats.append({
            "ward_id": w["id"],
            "ward_number": w["ward_number"],
            "name": w["name"],
            "center_lat": w["center_lat"],
            "center_lng": w["center_lng"],
            "boundary_geojson": w["boundary_geojson"],
            "issue_count": len(w_issues),
            "avg_priority": avg_p,
            "top_category": top_cat,
            "color_tier": tier,
        })

    for idx, cl in enumerate(clusters, start=1):
        tier = "RED" if cl["recurrence_level"] == "HIGH" and cl["avg_priority_score"] >= 75 else (
            "ORANGE" if cl["recurrence_level"] in ("HIGH", "MEDIUM") else "YELLOW"
        )
        hotspots.append({
            "hotspot_id": f"HOTSPOT #{idx:02d}",
            "cluster_id": cl["cluster_id"],
            "ward_label": cl["ward_label"],
            "category": cl["category"],
            "related_reports": cl["report_count"],
            "priority": cl["avg_priority_score"],
            "recurrence": cl["recurrence_level"],
            "estimated_risk": "HIGH" if tier in ("RED", "ORANGE") else "MEDIUM",
            "color_tier": tier,
            "lat": cl["centroid_lat"],
            "lng": cl["centroid_lng"],
            "radius_meters": cl["radius_meters"],
            "recommended_action": cl["recommended_action"],
            "analysis_type": "CIVICNEXUS AI ANALYSIS",
        })

    # Panchayat rough boundary polygon around centroid
    clat, clng = panchayat["center_lat"], panchayat["center_lng"]
    d = 0.0095
    panchayat_boundary = [
        [round(clat - d, 6), round(clng - d, 6)],
        [round(clat - d, 6), round(clng + d, 6)],
        [round(clat + d, 6), round(clng + d, 6)],
        [round(clat + d, 6), round(clng - d, 6)],
    ]

    work_pins = []
    for idx, wk in enumerate(works):
        w_lat = wk.get("lat") or round(clat + ((idx % 3) - 1) * 0.004, 6)
        w_lng = wk.get("lng") or round(clng + (((idx // 3) % 3) - 1) * 0.004, 6)
        work_pins.append({
            "work_id": wk["work_id"],
            "work_name": wk["work_name"],
            "category": wk["category"],
            "status": wk["status"],
            "estimated_value_inr": wk.get("estimated_value_inr"),
            "source_name": wk["source_name"],
            "lat": w_lat,
            "lng": w_lng,
            "data_type": wk.get("data_type", "official_reference"),
        })

    return {
        "panchayat": panchayat,
        "panchayat_boundary": panchayat_boundary,
        "wards": ward_stats,
        "hotspots": hotspots,
        "government_works": work_pins,
        "analysis_type": "CIVICNEXUS AI ANALYSIS",
    }

