from fastapi import APIRouter
from app.models.auth import LoginIn, TokenOut
from app.services import auth_service

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=TokenOut)
async def login(body: LoginIn):
    return await auth_service.login(body.email, body.password)
