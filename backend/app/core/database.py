from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorGridFSBucket
from pymongo.errors import OperationFailure
from app.core.config import settings

client = AsyncIOMotorClient(settings.MONGO_URL)
db = client[settings.DB_NAME]

_fs: AsyncIOMotorGridFSBucket | None = None


def get_fs() -> AsyncIOMotorGridFSBucket:
    # Created lazily inside the running event loop (required on Python 3.14+)
    global _fs
    if _fs is None:
        _fs = AsyncIOMotorGridFSBucket(db)
    return _fs


async def create_indexes():
    for field in ("driver_id", "phone", "pan", "aadhaar"):
        await db.drivers.create_index(field, unique=True)
    await db.admins.create_index("email", unique=True)
    await db.vehicles.create_index("vehicle_code", unique=True, sparse=True)
    await db.vehicles.create_index("vin", unique=True, sparse=True)
    await db.vehicles.create_index("motor_no", unique=True, sparse=True)
    await db.vehicles.create_index("battery_no", unique=True, sparse=True)
    try:
        await db.audits.create_index("audit_id", unique=True)
        await db.audits.create_index("photo_ids", unique=True)
        await db.audits.create_index("created_at")
    except OperationFailure as e:
        print("WARNING: audits are not ready:", e)
