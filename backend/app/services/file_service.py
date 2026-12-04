from bson.errors import InvalidId
from fastapi import HTTPException, UploadFile
from fastapi.responses import Response
from gridfs.errors import NoFile
from app.core.config import settings
from app.repositories import file_repo


async def save_upload(f: UploadFile, label: str) -> str:
    if f.content_type not in settings.ALLOWED_UPLOAD_TYPES:
        raise HTTPException(400, f"{label}: only JPG, PNG or PDF allowed")
    data = await f.read()
    if len(data) > settings.MAX_UPLOAD_BYTES:
        raise HTTPException(400, f"{label}: max 5 MB")
    return await file_repo.upload(f.filename or label, data, {"content_type": f.content_type, "label": label})


async def stream(file_id: str) -> Response:
    try:
        data, content_type = await file_repo.download(file_id)
    except (InvalidId, NoFile):
        raise HTTPException(404, "File not found")
    return Response(data, media_type=content_type)
