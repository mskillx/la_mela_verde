from datetime import datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, field_validator


class ServiceCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: Optional[Decimal] = None
    duration_minutes: int
    emoji: Optional[str] = None
    color_scheme: Optional[str] = "green"
    is_featured: bool = False
    is_active: bool = True
    sort_order: int = 0

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Name cannot be empty")
        return v.strip()

    @field_validator("duration_minutes")
    @classmethod
    def positive_duration(cls, v: int) -> int:
        if v <= 0:
            raise ValueError("Duration must be positive")
        return v


class ServiceUpdate(ServiceCreate):
    pass


class ServiceResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    price: Optional[Decimal]
    duration_minutes: int
    emoji: Optional[str]
    color_scheme: Optional[str]
    is_featured: bool
    is_active: bool
    sort_order: int
    created_at: datetime

    model_config = {"from_attributes": True}
