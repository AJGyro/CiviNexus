from datetime import date


def generate_village_priority_report(
    panchayat: dict,
    data_sources: list[dict],
    works: list[dict],
    issues: list[dict],
    clusters: list[dict],
    hotspots: list[dict],
    predictions: list[dict],
) -> dict:
    """Generates the 12-section Village Priority & Development Intelligence Report."""
    total_issues = len(issues)
    resolved_issues = sum(1 for i in issues if i["status"] == "Resolved")
    open_issues = total_issues - resolved_issues

    # Problem category breakdown
    cat_counts: dict[str, int] = {}
    for i in issues:
        cat_counts[i["category"]] = cat_counts.get(i["category"], 0) + 1
    problem_categories = [
        {
            "category": k,
            "count": v,
            "percentage": round((v / total_issues) * 100, 1) if total_issues else 0.0,
        }
        for k, v in sorted(cat_counts.items(), key=lambda x: x[1], reverse=True)
    ]

    # Government works category breakdown (Development Activity)
    work_cats: dict[str, int] = {}
    total_work_val = 0.0
    for w in works:
        work_cats[w["category"]] = work_cats.get(w["category"], 0) + 1
        if w.get("estimated_value_inr"):
            total_work_val += float(w["estimated_value_inr"])

    dev_activity = [
        {
            "category": k,
            "count": v,
            "percentage": round((v / len(works)) * 100, 1) if works else 0.0,
        }
        for k, v in sorted(work_cats.items(), key=lambda x: x[1], reverse=True)
    ]

    top_problem_cat = problem_categories[0]["category"] if problem_categories else "Drainage"
    top_work_cat = dev_activity[0]["category"] if dev_activity else "Roads"

    development_insights = [
        {
            "title": "Development vs Citizen Grievance Overlap",
            "insight": (
                f"{top_work_cat}-related works represent {dev_activity[0]['percentage'] if dev_activity else 0}% of recorded Panchayat activity, "
                f"whereas {top_problem_cat} accounts for {problem_categories[0]['percentage'] if problem_categories else 0}% of reported issues."
            ),
            "recommendation": "Review whether recurring citizen-reported drainage and water bottlenecks align with current GPDP work allocations.",
            "analysis_type": "CIVICNEXUS ANALYSIS",
        }
    ]

    top_priorities = sorted(issues, key=lambda i: float(i.get("priority_score", 0)), reverse=True)[:10]

    recommendations = [
        f"Prioritize preventive desilting & culvert inspection in top hotspot wards for {top_problem_cat} ahead of peak rainfall.",
        "Cross-verify Tender-stage government works against high-priority open grievances before new budget sanction.",
        "Maintain Panchayat review approval on all AI resolver recommendations across Statutory and Support tracks.",
        "Require before/after geo-tagged evidence sign-off prior to closing critical/high priority issues.",
    ]

    limitations = [
        "Individual citizen grievance data is not publicly available; complaint records in this prototype are synthetic.",
        "AI priority scores and 30-day risk estimates are decision-support estimates, not guaranteed predictions.",
        "Resolver matching is a prototype recommendation system; officials retain final routing authority.",
        "Evidence analysis provides a confidence indicator, not cryptographic or forensic proof of authenticity.",
        "Public tender records do not necessarily represent completed physical work.",
    ]

    return {
        "generated_date": date.today().isoformat(),
        "panchayat_profile": panchayat,
        "summary": {
            "total_issues": total_issues,
            "open_issues": open_issues,
            "resolved_issues": resolved_issues,
            "resolution_rate_pct": round((resolved_issues / total_issues) * 100, 1) if total_issues else 0.0,
            "total_works": len(works),
            "total_work_value_inr": total_work_val,
            "recurring_clusters": len(clusters),
            "hotspots": len(hotspots),
        },
        "data_sources": data_sources,
        "government_works": works,
        "development_activity": dev_activity,
        "problem_categories": problem_categories,
        "priority_issues": top_priorities,
        "recurring_problems": clusters[:8],
        "hotspots": hotspots[:8],
        "predictive_risks": predictions,
        "development_insights": development_insights,
        "recommendations": recommendations,
        "data_limitations": limitations,
        "honesty_labels": {
            "official": "Official government baseline information (LGD, Census 2011, IMD, eGramSwaraj format)",
            "analysis": "CIVICNEXUS AI ANALYSIS (Priority, Clusters, Hotspots, Risk, Match, Development Insights)",
            "synthetic": "SYNTHETIC PROTOTYPE DATA (Individual citizen complaints & prototype partner records)",
        },
    }

