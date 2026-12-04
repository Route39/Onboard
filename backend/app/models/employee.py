from datetime import datetime
from pydantic import BaseModel
from app.models.common import City


class EmployeeOut(BaseModel):
    employee_id: str
    name: str
    phone: str
    city: City
    designation: str
    department: str
    joining_date: str | None = None  # YYYY-MM-DD
    status: str = "active"
    pan: str
    aadhaar_masked: str
    photo_file_id: str
    aadhaar_file_id: str
    pan_file_id: str
    emergency_name: str | None = None
    emergency_phone: str | None = None
    emergency_relation: str | None = None
    bank_account: str | None = None
    ifsc: str | None = None
    created_at: datetime


class EmployeeDetailOut(EmployeeOut):
    aadhaar: str
