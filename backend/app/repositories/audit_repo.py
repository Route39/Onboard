from bson import ObjectId
from app.core.database import db


async def insert(doc: dict) -> None:
    await db.audits.insert_one(doc)


async def get(audit_id: str) -> dict | None:
    return await db.audits.find_one({"audit_id": audit_id})


async def find_by_photo(photo_id: str) -> dict | None:
    return await db.audits.find_one({"photo_ids": photo_id})


async def search(query: dict, skip: int, limit: int) -> tuple[int, list[dict]]:
    total = await db.audits.count_documents(query)
    return total, [a async for a in db.audits.find(query).sort("created_at", -1).skip(skip).limit(limit)]


async def count_own_photos(ids: list[str], email: str) -> int:
    return await db["fs.files"].count_documents(
        {"_id": {"$in": [ObjectId(i) for i in ids]}, "metadata.kind": "audit", "metadata.uploaded_by": email})


async def find_captain(captain_no: str) -> dict | None:
    return await db.drivers.find_one({"$or": [{"driver_id": captain_no}, {"phone": captain_no}]})
