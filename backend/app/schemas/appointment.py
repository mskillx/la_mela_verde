from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, field_validator
from ..models.appointment import AppointmentStatus
from .service import ServiceResponse


class AppointmentCreate(BaseModel):
    owner_name: str
    owner_email: EmailStr
    owner_phone: str
    dog_name: str
    notes: Optional[str] = None
    appointment_datetime: datetime
    service_id: Optional[int] = None

    @field_validator("owner_name", "dog_name", "owner_phone")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class AppointmentUpdate(BaseModel):
    status: AppointmentStatus


class AppointmentResponse(BaseModel):
    id: int
    owner_name: str
    owner_email: str
    owner_phone: str
    dog_name: str
    notes: Optional[str]
    appointment_datetime: datetime
    status: AppointmentStatus
    service_id: Optional[int]
    service: Optional[ServiceResponse]
    created_at: datetime

    model_config = {"from_attributes": True}
