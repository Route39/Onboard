from datetime import datetime, timezone
from fastapi import HTTPException, UploadFile
from app.repositories import employee_repo, counter_repo
from app.services import file_service
from app.utils.formatters import mask_aadhaar


def serialize(d: dict) -> dict:
    d = dict(d)
    d.pop("_id", None)
    d["aadhaar_masked"] = mask_aadhaar(d.pop("aadhaar"))
    return d


def serialize_detail(d: dict) -> dict:
    out = serialize(d)
    out["aadhaar"] = d["aadhaar"]
    return out


async def next_employee_id() -> str:
    # Atomic global counter -> R39001, R39002 ...
    seq = await counter_repo.next_seq("employee")
    return f"R39{seq:03d}"


async def create(name, phone, city, designation, department, joining_date, pan, aadhaar,
                 emergency_name, emergency_phone, emergency_relation, bank_account, ifsc,
                 photo: UploadFile, aadhaar_doc: UploadFile, pan_doc: UploadFile) -> dict:
    pan = pan.upper()
    ifsc = ifsc.upper() if ifsc else None
    if emergency_phone == phone:
        raise HTTPException(400, "Emergency contact number must be different from the employee's number")
    if await employee_repo.find_duplicate(phone, pan, aadhaar):
        raise HTTPException(409, "Employee with this phone, PAN or Aadhaar already exists")

    files = {
        "photo_file_id": await file_service.save_upload(photo, "photo"),
        "aadhaar_file_id": await file_service.save_upload(aadhaar_doc, "aadhaar"),
        "pan_file_id": await file_service.save_upload(pan_doc, "pan"),
    }
    doc = {"employee_id": await next_employee_id(), "name": name.strip(), "phone": phone,
           "city": city, "designation": designation.strip(), "department": department.strip(),
           "joining_date": joining_date, "status": "active", "pan": pan, "aadhaar": aadhaar,
           "emergency_name": emergency_name.strip(), "emergency_phone": emergency_phone,
           "emergency_relation": (emergency_relation or "").strip() or None,
           "bank_account": bank_account or None, "ifsc": ifsc,
           **files, "created_at": datetime.now(timezone.utc)}
    await employee_repo.insert(doc)
    return serialize(doc)


async def list_all(city: str | None = None) -> list[dict]:
    return [serialize(d) for d in await employee_repo.list_all(city)]


async def get(employee_id: str) -> dict:
    d = await employee_repo.get_by_employee_id(employee_id)
    if not d:
        raise HTTPException(404, "Employee not found")
    return serialize_detail(d)
