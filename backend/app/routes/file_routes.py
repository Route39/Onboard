from fastapi import APIRouter
from app.services import file_service

router = APIRouter(prefix="/api/files", tags=["files"])


@router.get("/{file_id}")
async def get_file(file_id: str):
    return await file_service.stream(file_id)
