from fastapi import APIRouter, Depends
from app.core.security import current_user, require_admin_role
from app.models.staff import StaffCreate, StaffUpdate, PasswordReset, StaffOut
from app.services import staff_service

# Only users with the "admin" role can manage staff.
router = APIRouter(prefix="/api/staff", tags=["staff"])
me_router = APIRouter(prefix="/api/me", tags=["auth"])


@router.get("", response_model=list[StaffOut])
async def list_staff(_: str = Depends(require_admin_role)):
    return await staff_service.list_all()


@router.post("", response_model=StaffOut, status_code=201)
async def create_staff(body: StaffCreate, _: str = Depends(require_admin_role)):
    return await staff_service.create(body)


@router.patch("/{staff_id}", response_model=StaffOut)
async def update_staff(staff_id: str, body: StaffUpdate, me: str = Depends(require_admin_role)):
    return await staff_service.update(staff_id, body, me)


@router.post("/{staff_id}/reset-password", response_model=StaffOut)
async def reset_staff_password(staff_id: str, body: PasswordReset, _: str = Depends(require_admin_role)):
    return await staff_service.reset_password(staff_id, body.password)


@me_router.get("")
async def me(user: dict = Depends(current_user)):
    return {"email": user["email"], "name": user.get("name") or user["email"].split("@")[0], "role": user.get("role", "admin"),
            "phone": user.get("phone"), "designation": user.get("designation"), "city": user.get("city")}
