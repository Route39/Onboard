from datetime import datetime
from pydantic import BaseModel
from app.models.common import City, PHONE_RE, PAN_RE, AADHAAR_RE  # noqa: F401 (re-exported)


class DriverOut(BaseModel):
    driver_id: str
    name: str
    phone: str
    city: City
    vehicle_id: str | None = None
    pan: str
    aadhaar_masked: str
    photo_file_id: str
    aadhaar_file_id: str
    pan_file_id: str
    # Added later: older drivers do not have these, so all optional on output.
    license_no: str | None = None
    license_file_id: str | None = None
    emergency_name: str | None = None
    emergency_phone: str | None = None
    emergency_relation: str | None = None
    created_at: datetime


class DriverDetailOut(DriverOut):
    aadhaar: str
