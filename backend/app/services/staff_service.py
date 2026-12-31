import datetime as dt
from bson import ObjectId
from fastapi import HTTPException
from app.core.security import hash_password
from app.models.staff import StaffCreate, StaffUpdate
from app.repositories import staff_repo


def _oid(staff_id: str) -> ObjectId:
    if not ObjectId.is_valid(staff_id):
        raise HTTPException(404, "Staff member not found")
    return ObjectId(staff_id)


async def list_all() -> list[dict]:
    return await staff_repo.list_all()


async def create(data: StaffCreate) -> dict:
    email = data.email.strip().lower()
    if await staff_repo.get_by_email(email):
        raise HTTPException(409, "A user with this email already exists")
    return await staff_repo.insert({
        "email": email,
        "name": data.name.strip(),
        "phone": data.phone,
        "designation": (data.designation or "").strip() or None,
        "role": data.role,
        "city": data.city.value if data.city else None,
        "active": True,
        "password_hash": hash_password(data.password),
        "created_at": dt.datetime.now(dt.timezone.utc).isoformat(),
    })


async def update(staff_id: str, data: StaffUpdate, me_email: str) -> dict:
    oid = _oid(staff_id)
    target = await staff_repo.get(oid)
    if not target:
        raise HTTPException(404, "Staff member not found")
    patch = data.model_dump(exclude_unset=True)
    if "city" in patch and patch["city"] is not None:
        patch["city"] = patch["city"].value
    if target["email"] == me_email and (patch.get("active") is False or ("role" in patch and patch["role"] != "admin")):
        raise HTTPException(400, "You cannot deactivate or demote your own account")
    if not patch:
        return staff_repo.to_out(target)
    return await staff_repo.update(oid, patch)


async def reset_password(staff_id: str, password: str) -> dict:
    oid = _oid(staff_id)
    if not await staff_repo.get(oid):
        raise HTTPException(404, "Staff member not found")
    return await staff_repo.update(oid, {"password_hash": hash_password(password)})
