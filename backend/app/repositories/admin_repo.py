from app.core.database import db


async def get_by_email(email: str) -> dict | None:
    return await db.admins.find_one({"email": email.lower()})
