import shutil
from datetime import datetime, timedelta, timezone
import jwt
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.security import HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from app.core.config import settings
from app.core.database import db
from app.core.security import bearer
from app.models.audit import AuditIn, AuditOut
from app.services import audit_service

# No login: any 10-digit mobile number gives a 2-hour pass that can only send an audit
router = APIRouter(prefix="/api/driver-audits", tags=["driver audits"])
PHOTOS_PER_DAY = 40  # for each mobile number
FREE_SPACE_NEEDED = 3 * 1024 ** 3  # stop taking photos below 3 GB, so the other apps on the server keep running


class StartIn(BaseModel):
    phone: str = Field(pattern=r"^[0-9]{10}$")


def sender(c: HTTPAuthorizationCredentials = Depends(bearer)) -> dict:
    try:
        data = jwt.decode(c.credentials if c else "", settings.JWT_SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        data = {}
    if data.get("scope") != "driver-audit":
        raise HTTPException(401, "Please enter the mobile number again")
    return data


@router.post("/start")
async def start(body: StartIn):
    driver = await db.drivers.find_one({"phone": {"$in": [body.phone, f"91{body.phone}", f"+91{body.phone}"]}})
    who = f"Driver {driver['driver_id']}" if driver else f"Mobile {body.phone}"
    exp = datetime.now(timezone.utc) + timedelta(hours=2)
    data = {"sub": who, "phone": driver["phone"] if driver else body.phone, "scope": "driver-audit", "exp": exp}
    return {"token": jwt.encode(data, settings.JWT_SECRET, algorithm="HS256")}


@router.post("/photos", status_code=201)
async def upload_photo(photo: UploadFile = File(...), who: dict = Depends(sender)):
    if shutil.disk_usage("/").free < FREE_SPACE_NEEDED:
        raise HTTPException(503, "Photos cannot be saved right now. Please contact the office")
    since = datetime.now(timezone.utc) - timedelta(days=1)
    used = await db["fs.files"].count_documents({"metadata.uploaded_by": who["sub"], "uploadDate": {"$gte": since}})
    if used >= PHOTOS_PER_DAY:
        raise HTTPException(429, "Too many photos today. Please contact the office")
    return await audit_service.save_photo(photo, who["sub"])


@router.post("", response_model=AuditOut, status_code=201)
async def create_audit(body: AuditIn, who: dict = Depends(sender)):
    return await audit_service.create(body.model_copy(update={"captain_no": who["phone"]}), who["sub"])
