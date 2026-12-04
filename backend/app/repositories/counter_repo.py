from pymongo import ReturnDocument
from app.core.database import db


async def next_seq(key: str) -> int:
    c = await db.counters.find_one_and_update(
        {"_id": key}, {"$inc": {"seq": 1}}, upsert=True, return_document=ReturnDocument.AFTER)
    return c["seq"]
