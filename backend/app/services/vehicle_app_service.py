from datetime import datetime, timezone
from fastapi import HTTPException
from pymongo.errors import DuplicateKeyError
from app.repositories import counter_repo, vehicle_app_repo, vehicle_repo
from app.services import file_service
from app.services.vehicle_service import serialize
from app.utils.formatters import normalize_reg_no

UNIQUE = {"vin": "Chassis number", "motor_no": "Motor number", "battery_no": "Battery number"}
NEEDS_EXPIRY = {"permit": "Permit", "fitness": "Fitness certificate"}


def has_file(f) -> bool:
    return f is not None and bool(f.filename)


async def next_vehicle_code() -> str:
    # R39V001, R39V002 ... skips any ID already typed in by hand
    while True:
        code = f"R39V{await counter_repo.next_seq('vehicle'):03d}"
        if not await vehicle_app_repo.find_other("vehicle_code", code, ""):
            return code


async def onboard(reg_no: str, data: dict, files: dict, email: str) -> dict:
    reg = normalize_reg_no(reg_no)
    old = await vehicle_repo.get(reg)
    if old and old.get("onboarded_at"):
        raise HTTPException(409, "This vehicle is already onboarded")

    data = {k: v.isoformat() if k.endswith("_expiry") else v.strip() for k, v in data.items() if v}
    for field, label in UNIQUE.items():
        data[field] = data[field].upper().replace(" ", "")
        if await vehicle_app_repo.find_other(field, data[field], reg):
            raise HTTPException(409, f"{label} already belongs to another vehicle")
    for key, label in NEEDS_EXPIRY.items():
        if has_file(files[f"{key}_file_id"][0]) and not data.get(f"{key}_expiry"):
            raise HTTPException(400, f"{label}: expiry date is required")

    for key, (f, label) in files.items():
        if has_file(f):
            data[key] = await file_service.save_upload(f, label)
    now = datetime.now(timezone.utc)
    data.update(onboarded_by=email, onboarded_at=now)
    if not (old and old.get("vehicle_code")):
        data["vehicle_code"] = await next_vehicle_code()
    try:
        if old is None:
            await vehicle_repo.insert({"_id": reg, **data, "assigned_driver": None, "created_at": now})
        elif not await vehicle_app_repo.fill(reg, data):
            raise HTTPException(409, "This vehicle is already onboarded")
    except DuplicateKeyError:
        raise HTTPException(409, "This vehicle or one of its numbers already exists")
    return serialize({**(old or {}), "_id": reg, **data})


async def mine(email: str) -> list[dict]:
    return [serialize(v) for v in await vehicle_app_repo.list_by(email)]
