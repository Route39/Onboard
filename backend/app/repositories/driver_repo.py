from app.core.database import db


async def find_duplicate(phone: str, pan: str, aadhaar: str, license_no: str | None = None, exclude: str | None = None) -> dict | None:
    conds = [{"phone": phone}, {"pan": pan}, {"aadhaar": aadhaar}]
    if license_no:
        conds.append({"license_no": license_no})
    q = {"$or": conds}
    if exclude:
        q["driver_id"] = {"$ne": exclude}
    return await db.drivers.find_one(q)


async def insert(doc: dict) -> None:
    await db.drivers.insert_one(doc)


async def list_all(city: str | None = None) -> list[dict]:
    q = {"city": city} if city else {}
    return [d async for d in db.drivers.find(q).sort("created_at", -1)]


async def get_by_driver_id(driver_id: str) -> dict | None:
    return await db.drivers.find_one({"driver_id": driver_id.upper()})


async def update(driver_id: str, fields: dict) -> None:
    await db.drivers.update_one({"driver_id": driver_id}, {"$set": fields})
