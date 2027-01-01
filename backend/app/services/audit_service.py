import re
from datetime import datetime, timedelta, timezone
from bson import ObjectId
from fastapi import HTTPException, UploadFile
from pymongo.errors import DuplicateKeyError
from app.core.config import settings
from app.models.audit import AUDIT_TYPES, AuditIn, PHOTO_LIMITS, REQUIRED_PHOTOS
from app.repositories import audit_repo, counter_repo, file_repo, vehicle_repo
from app.utils.formatters import normalize_reg_no

IST = timezone(timedelta(hours=5, minutes=30))


def to_out(a: dict) -> dict:
    at = a["created_at"]
    return {**a, "created_at": at if at.tzinfo else at.replace(tzinfo=timezone.utc)}


async def save_photo(f: UploadFile, email: str) -> dict:
    if f.content_type not in {"image/jpeg", "image/png"}:
        raise HTTPException(400, "Only JPG or PNG photos allowed")
    data = await f.read()
    if len(data) > settings.MAX_UPLOAD_BYTES:
        raise HTTPException(400, "Photo is larger than 5 MB")
    meta = {"content_type": f.content_type, "label": "audit", "kind": "audit", "uploaded_by": email}
    return {"id": await file_repo.upload(f.filename or "audit.jpg", data, meta)}


async def create(body: AuditIn, email: str) -> dict:
    photos = {k: v for k, v in body.photos.items() if v}
    for key, ids in photos.items():
        if key not in PHOTO_LIMITS or len(ids) > PHOTO_LIMITS[key]:
            raise HTTPException(400, "Too many photos, or an unknown photo field")
    ids = [i for v in photos.values() for i in v]
    if REQUIRED_PHOTOS - photos.keys():
        raise HTTPException(400, "Add the captain selfie and the front, left, right and back photos")
    if len(set(ids)) != len(ids) or not all(ObjectId.is_valid(i) for i in ids):
        raise HTTPException(400, "Photo upload problem. Please add the photos again")

    # A retry after a lost connection returns the audit that was already saved
    saved = await audit_repo.find_by_photo(ids[0])
    if saved and saved["submitted_by"] == email:
        return to_out(saved)
    if await audit_repo.count_own_photos(ids, email) != len(ids):
        raise HTTPException(400, "Photo upload problem. Please add the photos again")

    vehicle_no = normalize_reg_no(body.vehicle_no)
    captain_no = body.captain_no.upper()
    vehicle = await vehicle_repo.get(vehicle_no) or {}
    captain = await audit_repo.find_captain(captain_no) or {}
    doc = {"audit_id": f"AUD{await counter_repo.next_seq('audit'):04d}", "captain_no": captain_no,
           "captain_name": captain.get("name"), "vehicle_no": vehicle_no, "city": vehicle.get("city"),
           "audit_type": body.audit_type, "kilometer": body.kilometer, "photos": photos, "photo_ids": ids,
           "submitted_by": email, "created_at": datetime.now(timezone.utc)}
    try:
        await audit_repo.insert(doc)
    except DuplicateKeyError:
        raise HTTPException(409, "This audit was already submitted")
    return to_out(doc)


async def search(date_from: datetime | None, date_to: datetime | None, audit_type: str | None, city: str | None,
                 q: str | None, email: str | None, skip: int, limit: int) -> dict:
    query: dict = {}
    if email:
        query["submitted_by"] = email
    if audit_type:
        query["audit_type"] = {"$nin": [*AUDIT_TYPES, None]} if audit_type == "Other" else audit_type
    if city:
        query["city"] = city
    if date_from:
        query.setdefault("created_at", {})["$gte"] = date_from.replace(tzinfo=IST)
    if date_to:
        query.setdefault("created_at", {})["$lt"] = date_to.replace(tzinfo=IST) + timedelta(minutes=1)
    if q and q.strip():
        text = {"$regex": re.escape(q.upper().replace(" ", ""))}
        query["$or"] = [{"vehicle_no": text}, {"captain_no": text}, {"audit_id": text}]
    total, items = await audit_repo.search(query, skip, limit)
    return {"total": total, "items": [to_out(a) for a in items]}


async def get(audit_id: str) -> dict:
    a = await audit_repo.get(audit_id.upper())
    if a is None:
        raise HTTPException(404, "Audit not found")
    return to_out(a)
