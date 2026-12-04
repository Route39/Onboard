from app.core.database import db


async def get(reg_no: str) -> dict | None:
    return await db.vehicles.find_one({"_id": reg_no})


async def find_duplicate(reg_no: str, vehicle_code: str, vin: str) -> dict | None:
    return await db.vehicles.find_one({"$or": [{"_id": reg_no}, {"vehicle_code": vehicle_code}, {"vin": vin}]})


async def insert(doc: dict) -> None:
    await db.vehicles.insert_one(doc)


async def list_all(city: str | None = None, available: bool = False) -> list[dict]:
    q = {}
    if city:
        q["city"] = city
    if available:
        q["assigned_driver"] = None
    return [v async for v in db.vehicles.find(q).sort("_id", 1)]


async def assign_driver(reg_no: str, driver_id: str) -> None:
    await db.vehicles.update_one({"_id": reg_no}, {"$set": {"assigned_driver": driver_id}})


async def unassign(reg_no: str) -> None:
    await db.vehicles.update_one({"_id": reg_no}, {"$set": {"assigned_driver": None}})
