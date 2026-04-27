import enum
from sqlalchemy import Column, Integer, String, DateTime, Text, Enum
from sqlalchemy.sql import func
from ..database import Base


class AppointmentStatus(str, enum.Enum):
    pending = "pending"
    confirmed = "confirmed"
    completed = "completed"
    cancelled = "cancelled"


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    owner_name = Column(String(255), nullable=False)
    owner_email = Column(String(255), nullable=False)
    owner_phone = Column(String(50), nullable=False)
    dog_name = Column(String(255), nullable=False)
    notes = Column(Text, nullable=True)
    appointment_datetime = Column(DateTime, nullable=False)
    status = Column(
        Enum(AppointmentStatus),
        default=AppointmentStatus.pending,
        nullable=False,
    )
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
