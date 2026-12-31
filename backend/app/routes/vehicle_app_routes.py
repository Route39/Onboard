from datetime import date
from fastapi import APIRouter, Depends, File, Form, UploadFile
from app.core.security import require_admin
from app.models.common import City, VIN_RE
from app.models.vehicle import VehicleOut
from app.services import vehicle_app_service

# Used by the mobile app at /app. Any active staff or admin login can use it.
router = APIRouter(prefix="/api/vehicle-app", tags=["vehicle-app"])

REG_RE = r"^[A-Za-z0-9 ]{4,15}$"
SERIAL_RE = r"^[A-Za-z0-9/ -]{4,40}$"


@router.get("/vehicles", response_model=list[VehicleOut])
async def my_vehicles(email: str = Depends(require_admin)):
    return await vehicle_app_service.mine(email)


@router.post("/vehicles", response_model=VehicleOut, status_code=201)
async def onboard_vehicle(
    email: str = Depends(require_admin),
    reg_no: str = Form(..., pattern=REG_RE),
    city: City = Form(...),
    model: str = Form(..., min_length=2, max_length=60),
    vin: str = Form(..., pattern=VIN_RE),
    motor_no: str = Form(..., pattern=SERIAL_RE),
    battery_no: str = Form(..., pattern=SERIAL_RE),
    owner_name: str = Form(..., min_length=2, max_length=80),
    rc_expiry: date | None = Form(None),
    insurance_expiry: date = Form(...),
    permit_expiry: date | None = Form(None),
    fitness_expiry: date | None = Form(None),
    rc_doc: UploadFile = File(...),
    insurance_doc: UploadFile = File(...),
    permit_doc: UploadFile | None = File(None),
    fitness_doc: UploadFile | None = File(None),
    photo_front: UploadFile = File(...),
    photo_back: UploadFile | None = File(None),
    photo_side: UploadFile | None = File(None),
):
    data = {"city": city.value, "model": model, "vin": vin, "motor_no": motor_no, "battery_no": battery_no,
            "owner_name": owner_name, "rc_expiry": rc_expiry, "insurance_expiry": insurance_expiry,
            "permit_expiry": permit_expiry, "fitness_expiry": fitness_expiry}
    files = {"rc_file_id": (rc_doc, "RC"), "insurance_file_id": (insurance_doc, "Insurance"),
             "permit_file_id": (permit_doc, "Permit"), "fitness_file_id": (fitness_doc, "Fitness certificate"),
             "photo_front_file_id": (photo_front, "Front photo"), "photo_back_file_id": (photo_back, "Back photo"),
             "photo_side_file_id": (photo_side, "Side photo")}
    return await vehicle_app_service.onboard(reg_no, data, files, email)
