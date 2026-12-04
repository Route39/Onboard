from bson import ObjectId
from app.core.database import get_fs


async def upload(filename: str, data: bytes, metadata: dict) -> str:
    return str(await get_fs().upload_from_stream(filename, data, metadata=metadata))


async def download(file_id: str) -> tuple[bytes, str]:
    g = await get_fs().open_download_stream(ObjectId(file_id))
    data = await g.read()
    return data, (g.metadata or {}).get("content_type", "application/octet-stream")
