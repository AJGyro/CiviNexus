import hashlib
import hmac
import os
import time
from collections import defaultdict
from fastapi import Header, HTTPException, Request

DEMO_SECRET = os.getenv("CIVICNEXUS_DEMO_SECRET", "local-prototype-dev-only")
ALLOWED_UPLOAD_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".pdf"}
MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB

# Simple sliding-window rate limiter per client IP
_REQUEST_LOG: dict[str, list[float]] = defaultdict(list)


def rate_limit_guard(request: Request, max_per_minute: int = 240) -> None:
    ip = request.client.host if request.client else "local"
    now = time.time()
    recent = [t for t in _REQUEST_LOG[ip] if now - t < 60.0]
    if len(recent) >= max_per_minute:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please pause briefly.")
    recent.append(now)
    _REQUEST_LOG[ip] = recent


def create_demo_token(role: str) -> str:
    sig = hmac.new(DEMO_SECRET.encode("utf-8"), role.encode("utf-8"), hashlib.sha256).hexdigest()[:16]
    return f"{role}:{sig}"


def verify_role_header(x_civic_role: str | None = Header(default="Administrator")) -> str:
    allowed = {"Citizen", "Panchayat Officer", "NGO/CSR Partner", "Administrator"}
    role = x_civic_role if x_civic_role in allowed else "Citizen"
    return role


def require_official_role(x_civic_role: str | None = Header(default="Administrator")) -> str:
    role = verify_role_header(x_civic_role)
    if role not in {"Panchayat Officer", "Administrator"}:
        raise HTTPException(
            status_code=403,
            detail="Protected Panchayat action requires Panchayat Officer or Administrator role.",
        )
    return role


def validate_upload_filename(filename: str) -> str:
    clean = (filename or "").strip()
    if not clean or "." not in clean:
        raise HTTPException(status_code=400, detail="Invalid filename; file extension required.")
    ext = "." + clean.rsplit(".", 1)[1].lower()
    if ext not in ALLOWED_UPLOAD_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported upload extension '{ext}'. Allowed: {', '.join(sorted(ALLOWED_UPLOAD_EXTENSIONS))}",
        )
    return clean


def sanitize_issue_for_public(issue: dict) -> dict:
    """Strips private details, sensitive welfare descriptions, and exact personal location for Public Transparency."""
    is_sensitive = bool(issue.get("is_sensitive")) or issue.get("category") in {"Education", "Welfare", "Health"}
    return {
        "issue_id": issue["issue_id"],
        "panchayat_id": issue["panchayat_id"],
        "ward_label": issue["ward_label"],
        "category": issue["category"],
        "description": "Protected community welfare/education case (details restricted for privacy)" if is_sensitive else issue["description"],
        "reported_date": issue["reported_date"],
        "status": issue["status"],
        "priority_score": issue.get("priority_score"),
        "priority_band": issue.get("priority_band"),
        "days_pending": issue.get("days_pending"),
        "data_type": issue.get("data_type", "synthetic"),
    }

