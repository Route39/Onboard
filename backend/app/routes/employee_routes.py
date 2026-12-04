from fastapi import APIRouter, File, Form, UploadFile
from app.models.common import City, PHONE_RE, PAN_RE, AADHAAR_RE
from app.models.employee import EmployeeOut, EmployeeDetailOut
from app.services import employee_service

router = APIRouter(prefix="/api/employees", tags=["employees"])

DATE_RE = r"^\d{4}-\d{2}-\d{2}$"
IFSC_RE = r"^[A-Za-z]{4}0[A-Za-z0-9]{6}$"
ACCOUNT_RE = r"^\d{9,18}$"


@router.post("", response_model=EmployeeOut, status_code=201)
async def create_employee(
    name: str = Form(..., min_length=2),
    phone: str = Form(..., pattern=PHONE_RE),
    city: City = Form(...),
    designation: str = Form(..., min_length=2, max_length=60),
    department: str = Form(..., min_length=2, max_length=60),
    joining_date: str | None = Form(None, pattern=DATE_RE),
    pan: str = Form(..., pattern=PAN_RE),
    aadhaar: str = Form(..., pattern=AADHAAR_RE),
    emergency_name: str = Form(..., min_length=2, max_length=80),
    emergency_phone: str = Form(..., pattern=PHONE_RE),
    emergency_relation: str | None = Form(None, max_length=40),
    bank_account: str | None = Form(None, pattern=ACCOUNT_RE),
    ifsc: str | None = Form(None, pattern=IFSC_RE),
    photo: UploadFile = File(...),
    aadhaar_doc: UploadFile = File(...),
    pan_doc: UploadFile = File(...),
):
    return await employee_service.create(
        name, phone, city.value, designation, department, joining_date, pan, aadhaar,
        emergency_name, emergency_phone, emergency_relation, bank_account, ifsc,
        photo, aadhaar_doc, pan_doc,
    )


@router.get("", response_model=list[EmployeeOut])
async def list_employees(city: City | None = None):
    return await employee_service.list_all(city.value if city else None)


@router.get("/{employee_id}", response_model=EmployeeDetailOut)
async def get_employee(employee_id: str):
    return await employee_service.get(employee_id)
