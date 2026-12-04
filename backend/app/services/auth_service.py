from fastapi import HTTPException
from app.core.security import verify_password, create_token
from app.repositories import admin_repo


async def login(email: str, password: str) -> dict:
    admin = await admin_repo.get_by_email(email)
    if not admin or not verify_password(password, admin["password_hash"]):
        raise HTTPException(401, "Invalid email or password")
    if admin.get("active", True) is False:
        raise HTTPException(403, "This account has been deactivated")
    return {"access_token": create_token(admin["email"]), "token_type": "bearer"}
