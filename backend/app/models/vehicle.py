from datetime import datetime
from pydantic import BaseModel, Field
from app.models.common import City, VEHICLE_CODE_RE, VIN_RE


class VehicleIn(BaseModel):
    vehicle_code: str = Field(..., pattern=VEHICLE_CODE_RE)
    reg_no: str = Field(..., min_length=4)
    vin: str = Field(..., pattern=VIN_RE)
    city: City


class VehicleOut(BaseModel):
    reg_no: str
    vehicle_code: str | None = None
    vin: str | None = None
    city: City
    assigned_driver: str | None = None
    # Filled in from the Vehicle Onboard app
    model: str | None = None
    motor_no: str | None = None
    battery_no: str | None = None
    owner_name: str | None = None
    rc_expiry: str | None = None
    insurance_expiry: str | None = None
    permit_expiry: str | None = None
    fitness_expiry: str | None = None
    rc_file_id: str | None = None
    insurance_file_id: str | None = None
    permit_file_id: str | None = None
    fitness_file_id: str | None = None
    photo_front_file_id: str | None = None
    photo_back_file_id: str | None = None
    photo_side_file_id: str | None = None
    onboarded_by: str | None = None
    onboarded_at: datetime | None = None
