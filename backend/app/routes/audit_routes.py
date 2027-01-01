from datetime import datetime
from fastapi import APIRouter, Depends, File, Query, UploadFile
from app.core.security import require_admin
from app.models.audit import AuditIn, AuditOut, AuditPage
from app.models.common import City
from app.services import audit_service

router = APIRouter(prefix="/api/audits", tags=["audits"])


@router.post("/photos", status_code=201)
async def upload_photo(photo: UploadFile = File(...), email: str = Depends(require_admin)):
    return await audit_service.save_photo(photo, email)


@router.post("", response_model=AuditOut, status_code=201)
async def create_audit(body: AuditIn, email: str = Depends(require_admin)):
    return await audit_service.create(body, email)


@router.get("/mine", response_model=AuditPage)
async def my_audits(date_from: datetime | None = None, date_to: datetime | None = None, audit_type: str | None = None,
                    q: str | None = Query(None, max_length=40),
                    skip: int = Query(0, ge=0), email: str = Depends(require_admin)):
    return await audit_service.search(date_from, date_to, audit_type, None, q, email, skip, 50)


@router.get("", response_model=AuditPage)
async def list_audits(date_from: datetime | None = None, date_to: datetime | None = None, audit_type: str | None = None,
                      city: City | None = None, q: str | None = Query(None, max_length=40),
                      skip: int = Query(0, ge=0), _: str = Depends(require_admin)):
    return await audit_service.search(date_from, date_to, audit_type, city.value if city else None, q, None, skip, 50)


@router.get("/{audit_id}", response_model=AuditOut)
async def get_audit(audit_id: str, _: str = Depends(require_admin)):
    return await audit_service.get(audit_id)
