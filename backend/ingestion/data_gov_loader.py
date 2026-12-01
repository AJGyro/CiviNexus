import os
import requests


def fetch_data_gov_resource(resource_id: str = "sample-panchayat-resource", limit: int = 10) -> dict:
    """Fetches public Open Government Data from data.gov.in if DATA_GOV_API_KEY is configured.
    Never hard-codes API keys and falls back gracefully when offline or key is unset.
    """
    api_key = os.getenv("DATA_GOV_API_KEY", "").strip()
    if not api_key:
        return {
            "status": "skipped_no_api_key",
            "source_name": "data.gov.in",
            "source_url": "https://data.gov.in/",
            "verification_status": "api_key_configurable",
            "message": "DATA_GOV_API_KEY environment variable not set; using local verified LGD/Census & IMD baseline.",
            "records": [],
        }

    url = f"https://api.data.gov.in/resource/{resource_id}"
    try:
        resp = requests.get(url, params={"api-key": api_key, "format": "json", "limit": limit}, timeout=8)
        resp.raise_for_status()
        payload = resp.json()
        return {
            "status": "fetched",
            "source_name": "data.gov.in",
            "source_url": url,
            "verification_status": "verified_official",
            "records": payload.get("records", []),
        }
    except Exception as exc:
        return {
            "status": "fallback_offline",
            "source_name": "data.gov.in",
            "source_url": "https://data.gov.in/",
            "verification_status": "api_key_configurable",
            "message": f"Remote API unavailable ({exc}); retaining local verified baseline.",
            "records": [],
        }

