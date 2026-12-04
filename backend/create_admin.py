import asyncio, getpass
from app.core.database import db
from app.core.security import hash_password


async def main():
    email = input("Admin email: ").strip().lower()
    password = getpass.getpass("Password: ")
    await db.admins.update_one(
        {"email": email},
        {"$set": {"email": email, "password_hash": hash_password(password)}},
        upsert=True,
    )
    print("Admin saved:", email)


if __name__ == "__main__":
    asyncio.run(main())
