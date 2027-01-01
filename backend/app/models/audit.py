from datetime import datetime
from typing import Annotated
from pydantic import BaseModel, Field, StringConstraints

# Photo fields and how many files each one allows
PHOTO_LIMITS = {
    "selfie": 1, "front": 1, "left": 1, "right": 1, "back": 1, "dashboard": 1,
}
REQUIRED_PHOTOS = {"selfie", "front", "left", "right", "back"}
AUDIT_TYPES = ["Check-in Audit", "Check-out Audit"]  # anything else is "Other"


class AuditIn(BaseModel):
    captain_no: str = Field(pattern=r"^[A-Za-z0-9-]{3,20}$")
    vehicle_no: str = Field(pattern=r"^[A-Za-z0-9 ]{4,15}$")
    audit_type: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=40)]
    kilometer: int = Field(ge=0, le=9_999_999)
    photos: dict[str, list[str]]


class AuditOut(BaseModel):
    audit_id: str
    captain_no: str
    captain_name: str | None = None
    vehicle_no: str
    city: str | None = None
    audit_type: str | None = None
    kilometer: int | None = None
    shift: str | None = None  # only on older audits
    remarks: str = ""
    photos: dict[str, list[str]]
    submitted_by: str
    created_at: datetime


class AuditPage(BaseModel):
    total: int
    items: list[AuditOut]
