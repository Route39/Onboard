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
