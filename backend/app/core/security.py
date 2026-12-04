import os, hmac, hashlib, datetime as dt
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.core.config import settings
from app.core.database import db

ITERATIONS = 600_000
bearer = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    h = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)
    return f"{salt.hex()}${h.hex()}"


def verify_password(password: str, stored: str) -> bool:
    salt, h = stored.split("$")
    test = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), ITERATIONS)
    return hmac.compare_digest(test.hex(), h)


def create_token(subject: str) -> str:
    exp = dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=settings.JWT_EXPIRE_HOURS)
    return jwt.encode({"sub": subject, "exp": exp}, settings.JWT_SECRET, algorithm="HS256")


async def current_user(c: HTTPAuthorizationCredentials = Depends(bearer)) -> dict:
    """The logged-in user's DB record. Blocks deactivated accounts immediately."""
    if not c:
        raise HTTPException(401, "Not authenticated")
    try:
        email = jwt.decode(c.credentials, settings.JWT_SECRET, algorithms=["HS256"])["sub"]
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid or expired token")
    user = await db.admins.find_one({"email": email})
    if not user or user.get("active", True) is False:
        raise HTTPException(401, "Account disabled or not found")
    return user


async def require_admin(user: dict = Depends(current_user)) -> str:
    """Any active logged-in user (admin or staff). Returns the email."""
    return user["email"]


async def require_admin_role(user: dict = Depends(current_user)) -> str:
    """Only users with role 'admin' (accounts without a role count as admin)."""
    if user.get("role", "admin") != "admin":
        raise HTTPException(403, "Admin access required")
    return user["email"]
