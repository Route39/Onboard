from app.core.database import db


async def find_duplicate(phone: str, pan: str, aadhaar: str) -> dict | None:
    return await db.employees.find_one({"$or": [{"phone": phone}, {"pan": pan}, {"aadhaar": aadhaar}]})


async def insert(doc: dict) -> None:
    await db.employees.insert_one(doc)


async def list_all(city: str | None = None) -> list[dict]:
    q = {"city": city} if city else {}
    return [d async for d in db.employees.find(q).sort("created_at", -1)]


async def get_by_employee_id(employee_id: str) -> dict | None:
    return await db.employees.find_one({"employee_id": employee_id.upper()})
