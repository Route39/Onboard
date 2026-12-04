from fastapi import APIRouter, File, Form, UploadFile
from app.models.common import City, PHONE_RE, PAN_RE, AADHAAR_RE, LICENSE_RE
from app.models.driver import DriverOut, DriverDetailOut
from app.services import driver_service

router = APIRouter(prefix="/api/drivers", tags=["drivers"])


@router.post("", response_model=DriverOut, status_code=201)
async def create_driver(
    name: str = Form(..., min_length=2),
    phone: str = Form(..., pattern=PHONE_RE),
    city: City = Form(...),
    vehicle_id: str | None = Form(None),
    pan: str = Form(..., pattern=PAN_RE),
    aadhaar: str = Form(..., pattern=AADHAAR_RE),
    license_no: str = Form(..., pattern=LICENSE_RE),
    emergency_name: str = Form(..., min_length=2, max_length=80),
    emergency_phone: str = Form(..., pattern=PHONE_RE),
    emergency_relation: str | None = Form(None, max_length=40),
    photo: UploadFile = File(...),
    aadhaar_doc: UploadFile = File(...),
    pan_doc: UploadFile = File(...),
    license_doc: UploadFile | None = File(None),
):
    return await driver_service.create(
        name, phone, city.value, vehicle_id, pan, aadhaar,
        license_no, emergency_name, emergency_phone, emergency_relation,
        photo, aadhaar_doc, pan_doc, license_doc,
    )


@router.get("", response_model=list[DriverOut])
async def list_drivers(city: City | None = None):
    return await driver_service.list_all(city.value if city else None)


@router.get("/{driver_id}", response_model=DriverDetailOut)
async def get_driver(driver_id: str):
    return await driver_service.get(driver_id)


@router.patch("/{driver_id}", response_model=DriverDetailOut)
async def update_driver(
    driver_id: str,
    name: str | None = Form(None, min_length=2),
    phone: str | None = Form(None, pattern=PHONE_RE),
    city: City | None = Form(None),
    vehicle_id: str | None = Form(None),
    pan: str | None = Form(None, pattern=PAN_RE),
    aadhaar: str | None = Form(None, pattern=AADHAAR_RE),
    license_no: str | None = Form(None, pattern=LICENSE_RE),
    emergency_name: str | None = Form(None, min_length=2, max_length=80),
    emergency_phone: str | None = Form(None, pattern=PHONE_RE),
    emergency_relation: str | None = Form(None, max_length=40),
    photo: UploadFile | None = File(None),
    aadhaar_doc: UploadFile | None = File(None),
    pan_doc: UploadFile | None = File(None),
    license_doc: UploadFile | None = File(None),
):
    data = {"name": name, "phone": phone, "city": city.value if city else None, "vehicle_id": vehicle_id,
            "pan": pan, "aadhaar": aadhaar, "license_no": license_no, "emergency_name": emergency_name,
            "emergency_phone": emergency_phone, "emergency_relation": emergency_relation}
    files = {"photo_file_id": (photo, "photo"), "aadhaar_file_id": (aadhaar_doc, "aadhaar"),
             "pan_file_id": (pan_doc, "pan"), "license_file_id": (license_doc, "licence")}
    return await driver_service.update(driver_id, data, files)
