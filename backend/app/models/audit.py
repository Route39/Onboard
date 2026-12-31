from datetime import datetime
from pydantic import BaseModel, Field

# Photo fields and how many files each one allows
PHOTO_LIMITS = {
    "front": 5, "back": 5, "left": 5, "right": 5, "right_mirror": 1, "left_mirror": 1,
    "front_indicators": 5, "back_indicators": 5, "battery": 5, "charging_port": 1,
    "previous_dents": 5, "tyres": 5, "stepney": 1,
}


class AuditIn(BaseModel):
    captain_no: str = Field(pattern=r"^[A-Za-z0-9-]{3,20}$")
    vehicle_no: str = Field(pattern=r"^[A-Za-z0-9 ]{4,15}$")
    shift: str = Field(min_length=1, max_length=40)
    remarks: str = Field("", max_length=1000)
    photos: dict[str, list[str]]


class AuditOut(BaseModel):
    audit_id: str
    captain_no: str
    captain_name: str | None = None
    vehicle_no: str
    city: str | None = None
    shift: str
    remarks: str = ""
    photos: dict[str, list[str]]
    submitted_by: str
    created_at: datetime


class AuditPage(BaseModel):
    total: int
    items: list[AuditOut]
