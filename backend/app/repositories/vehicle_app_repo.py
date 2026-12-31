from app.core.database import db


async def find_other(field: str, value: str, reg_no: str) -> dict | None:
    return await db.vehicles.find_one({"$and": [{field: value}, {"_id": {"$ne": reg_no}}]})


async def fill(reg_no: str, fields: dict) -> bool:
    """Complete a vehicle that admin added earlier. False if it was already onboarded."""
    res = await db.vehicles.update_one({"_id": reg_no, "onboarded_at": None}, {"$set": fields})
    return res.matched_count == 1


async def list_by(email: str) -> list[dict]:
    return [v async for v in db.vehicles.find({"onboarded_by": email}).sort("onboarded_at", -1)]
