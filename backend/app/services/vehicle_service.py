from datetime import datetime, timezone
from fastapi import HTTPException
from pymongo.errors import DuplicateKeyError
from app.repositories import vehicle_repo
from app.utils.formatters import normalize_reg_no

DETAIL_FIELDS = (
    "model",
    "motor_no",
    "battery_no",
    "owner_name",
    "rc_expiry",
    "insurance_expiry",
    "permit_expiry",
    "fitness_expiry",
    "rc_file_id",
    "insurance_file_id",
    "permit_file_id",
    "fitness_file_id",
    "photo_front_file_id",
    "photo_back_file_id",
    "photo_side_file_id",
    "onboarded_by",
    "onboarded_at",
)


def serialize(v: dict) -> dict:
    return {"reg_no": v["_id"], "vehicle_code": v.get("vehicle_code"), "vin": v.get("vin"),
            "city": v["city"], "assigned_driver": v.get("assigned_driver"),
            **{f: v.get(f) for f in DETAIL_FIELDS}}


async def get(reg_no: str) -> dict:
    v = await vehicle_repo.get(normalize_reg_no(reg_no))
    if v is None:
        raise HTTPException(404, "Vehicle not found")
    return serialize(v)


async def create(vehicle_code: str, reg_no: str, vin: str, city: str) -> dict:
    reg = normalize_reg_no(reg_no)
    code = vehicle_code.strip().upper()
    vin = vin.strip().upper()

    dup = await vehicle_repo.find_duplicate(reg, code, vin)
    if dup:
        field = "Registration number" if dup["_id"] == reg else "Vehicle ID" if dup.get("vehicle_code") == code else "VIN"
        raise HTTPException(409, f"{field} already exists")

    doc = {"_id": reg, "vehicle_code": code, "vin": vin, "city": city,
           "assigned_driver": None, "created_at": datetime.now(timezone.utc)}
    try:
        await vehicle_repo.insert(doc)
    except DuplicateKeyError:
        raise HTTPException(409, "Vehicle already exists")
    return serialize(doc)


async def list_all(city: str | None = None, available: bool = False) -> list[dict]:
    return [serialize(v) for v in await vehicle_repo.list_all(city, available)]
