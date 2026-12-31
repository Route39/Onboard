from bson import ObjectId
from app.core.database import db


def to_out(d: dict) -> dict:
    return {
        "id": str(d["_id"]),
        "name": d.get("name") or d["email"].split("@")[0],
        "email": d["email"],
        "phone": d.get("phone"),
        "designation": d.get("designation"),
        "role": d.get("role", "admin"),
        "city": d.get("city"),
        "active": d.get("active", True),
        "created_at": d.get("created_at"),
    }


async def list_all() -> list[dict]:
    return [to_out(d) async for d in db.admins.find().sort("created_at", -1)]


async def get(oid: ObjectId) -> dict | None:
    return await db.admins.find_one({"_id": oid})


async def get_by_email(email: str) -> dict | None:
    return await db.admins.find_one({"email": email})


async def insert(doc: dict) -> dict:
    res = await db.admins.insert_one(doc)
    return to_out(await db.admins.find_one({"_id": res.inserted_id}))


async def update(oid: ObjectId, patch: dict) -> dict:
    await db.admins.update_one({"_id": oid}, {"$set": patch})
    return to_out(await db.admins.find_one({"_id": oid}))
