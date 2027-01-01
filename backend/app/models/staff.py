from typing import Literal
from pydantic import BaseModel, Field
from app.models.common import PHONE_RE, City

EMAIL_RE = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
Role = Literal["admin", "staff"]


class StaffCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(pattern=EMAIL_RE)
    phone: str | None = Field(None, pattern=PHONE_RE)
    designation: str | None = Field(None, max_length=60)
    role: Role = "staff"
    city: City | None = None
    password: str = Field(min_length=8, max_length=128)


class StaffUpdate(BaseModel):
    name: str | None = Field(None, min_length=2, max_length=80)
    phone: str | None = Field(None, pattern=PHONE_RE)
    designation: str | None = Field(None, max_length=60)
    role: Role | None = None
    city: City | None = None
    active: bool | None = None


class PasswordReset(BaseModel):
    password: str = Field(min_length=8, max_length=128)


class StaffOut(BaseModel):
    id: str
    name: str
    email: str
    phone: str | None = None
    designation: str | None = None
    role: Role
    city: str | None = None
    active: bool
    created_at: str | None = None
