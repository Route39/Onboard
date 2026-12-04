import re
from datetime import datetime, timezone
from fastapi import HTTPException, UploadFile
from app.repositories import driver_repo, vehicle_repo, counter_repo
from app.services import file_service
from app.utils.formatters import mask_aadhaar, normalize_reg_no


def serialize(d: dict) -> dict:
    d = dict(d)
    d.pop("_id", None)
    d["aadhaar_masked"] = mask_aadhaar(d.pop("aadhaar"))
    return d


def serialize_detail(d: dict) -> dict:
    out = serialize(d)
    out["aadhaar"] = d["aadhaar"]
    return out


async def next_driver_id(city: str) -> str:
    # Atomic global counter -> R39D001, R39D002 ...
    seq = await counter_repo.next_seq("driver")
    return f"R39D{seq:03d}"


async def create(name: str, phone: str, city: str, vehicle_id: str | None, pan: str, aadhaar: str,
                 license_no: str, emergency_name: str, emergency_phone: str, emergency_relation: str | None,
                 photo: UploadFile, aadhaar_doc: UploadFile, pan_doc: UploadFile,
                 license_doc: UploadFile | None = None) -> dict:
    pan = pan.upper()
    vehicle_id = normalize_reg_no(vehicle_id)
    license_no = re.sub(r"[\s-]", "", license_no).upper()
    emergency_relation = (emergency_relation or "").strip() or None

    if emergency_phone == phone:
        raise HTTPException(400, "Emergency contact number must be different from the driver's number")
    if await driver_repo.find_duplicate(phone, pan, aadhaar, license_no):
        raise HTTPException(409, "Driver with this phone, PAN, Aadhaar or licence number already exists")
    if vehicle_id:
        v = await vehicle_repo.get(vehicle_id)
        if not v:
            raise HTTPException(404, "Vehicle not found")
        if v.get("assigned_driver"):
            raise HTTPException(409, f"Vehicle already assigned to {v['assigned_driver']}")

    files = {
        "photo_file_id": await file_service.save_upload(photo, "photo"),
        "aadhaar_file_id": await file_service.save_upload(aadhaar_doc, "aadhaar"),
        "pan_file_id": await file_service.save_upload(pan_doc, "pan"),
        "license_file_id": (
            await file_service.save_upload(license_doc, "licence")
            if license_doc is not None and license_doc.filename else None
        ),
    }
    driver_id = await next_driver_id(city)
    doc = {"driver_id": driver_id, "name": name.strip(), "phone": phone, "city": city,
           "vehicle_id": vehicle_id, "pan": pan, "aadhaar": aadhaar,
           "license_no": license_no, "emergency_name": emergency_name.strip(),
           "emergency_phone": emergency_phone, "emergency_relation": emergency_relation,
           **files, "created_at": datetime.now(timezone.utc)}
    await driver_repo.insert(doc)
    if vehicle_id:
        await vehicle_repo.assign_driver(vehicle_id, driver_id)
    return serialize(doc)


async def list_all(city: str | None = None) -> list[dict]:
    return [serialize(d) for d in await driver_repo.list_all(city)]


async def get(driver_id: str) -> dict:
    d = await driver_repo.get_by_driver_id(driver_id)
    if not d:
        raise HTTPException(404, "Driver not found")
    return serialize_detail(d)


async def update(driver_id: str, data: dict, files: dict) -> dict:
    d = await driver_repo.get_by_driver_id(driver_id)
    if not d:
        raise HTTPException(404, "Driver not found")
    upd = {k: v for k, v in data.items() if v is not None}
    for k in ("name", "emergency_name", "emergency_relation"):
        if k in upd:
            upd[k] = upd[k].strip()
    if "pan" in upd:
        upd["pan"] = upd["pan"].upper()
    if "license_no" in upd:
        upd["license_no"] = re.sub(r"[\s-]", "", upd["license_no"]).upper()

    phone = upd.get("phone", d["phone"])
    if upd.get("emergency_phone", d.get("emergency_phone")) == phone:
        raise HTTPException(400, "Emergency contact number must be different from the driver's number")
    if any(k in upd for k in ("phone", "pan", "aadhaar", "license_no")):
        if await driver_repo.find_duplicate(phone, upd.get("pan", d["pan"]), upd.get("aadhaar", d["aadhaar"]),
                                            upd.get("license_no", d.get("license_no")), exclude=d["driver_id"]):
            raise HTTPException(409, "Another driver already has this phone, PAN, Aadhaar or licence number")

    new_v = upd.pop("vehicle_id", None)
    if new_v is not None:
        new_v = None if new_v.strip().upper() == "NONE" else normalize_reg_no(new_v)
        old_v = d.get("vehicle_id")
        if new_v != old_v:
            if new_v:
                v = await vehicle_repo.get(new_v)
                if not v:
                    raise HTTPException(404, "Vehicle not found")
                if v.get("assigned_driver") and v["assigned_driver"] != d["driver_id"]:
                    raise HTTPException(409, f"Vehicle already assigned to {v['assigned_driver']}")
            if old_v:
                await vehicle_repo.unassign(old_v)
            if new_v:
                await vehicle_repo.assign_driver(new_v, d["driver_id"])
            upd["vehicle_id"] = new_v

    for key, (f, label) in files.items():
        if f is not None and f.filename:
            upd[key] = await file_service.save_upload(f, label)

    upd["updated_at"] = datetime.now(timezone.utc)
    await driver_repo.update(d["driver_id"], upd)
    return serialize_detail({**d, **upd})
