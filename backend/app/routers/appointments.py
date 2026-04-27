from datetime import datetime, timedelta, time
from typing import Optional, List

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import and_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.appointment import Appointment, AppointmentStatus
from ..schemas.appointment import AppointmentCreate, AppointmentResponse, AppointmentUpdate
from ..utils.auth import decode_token
from ..config import settings

router = APIRouter(prefix="/appointments", tags=["appointments"])
security = HTTPBearer()


def require_admin(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> str:
    username = decode_token(credentials.credentials)
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return username


# ── Public endpoints ──────────────────────────────────────────────────────────

@router.get("/available-slots")
def get_available_slots(date: str = Query(..., description="Date in YYYY-MM-DD format"), db: Session = Depends(get_db)):
    """Return available time slots for the given date."""
    try:
        target_date = datetime.strptime(date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")

    day_start = datetime.combine(target_date, time.min)
    day_end = day_start + timedelta(days=1)

    booked_rows = (
        db.query(Appointment.appointment_datetime)
        .filter(
            and_(
                Appointment.appointment_datetime >= day_start,
                Appointment.appointment_datetime < day_end,
                Appointment.status.in_(
                    [AppointmentStatus.pending, AppointmentStatus.confirmed]
                ),
            )
        )
        .all()
    )
    booked_hours = {row[0].hour for row in booked_rows}

    slots = []
    for hour in range(settings.BUSINESS_HOURS_START, settings.BUSINESS_HOURS_END):
        slot_dt = datetime(target_date.year, target_date.month, target_date.day, hour, 0, 0)
        slots.append(
            {
                "datetime": slot_dt.isoformat(),
                "available": hour not in booked_hours,
                "label": f"{hour:02d}:00 – {hour + 1:02d}:00",
            }
        )
    return slots


@router.post("/", response_model=AppointmentResponse, status_code=201)
def create_appointment(payload: AppointmentCreate, db: Session = Depends(get_db)):
    """Book a new appointment (public)."""
    dt = payload.appointment_datetime

    # Validate business hours
    if dt.hour < settings.BUSINESS_HOURS_START or dt.hour >= settings.BUSINESS_HOURS_END:
        raise HTTPException(
            status_code=400,
            detail=f"Appointments are only available {settings.BUSINESS_HOURS_START}:00–{settings.BUSINESS_HOURS_END}:00",
        )

    # Prevent double booking
    conflict = db.query(Appointment).filter(
        and_(
            Appointment.appointment_datetime == dt,
            Appointment.status.in_(
                [AppointmentStatus.pending, AppointmentStatus.confirmed]
            ),
        )
    ).first()
    if conflict:
        raise HTTPException(status_code=409, detail="This time slot is already booked")

    record = Appointment(**payload.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


# ── Admin endpoints ───────────────────────────────────────────────────────────

@router.get("/stats/dashboard")
def get_dashboard_stats(
    admin: str = Depends(require_admin), db: Session = Depends(get_db)
):
    """Aggregate stats for the admin dashboard."""
    today = datetime.now().date()
    today_start = datetime.combine(today, time.min)
    today_end = today_start + timedelta(days=1)
    now = datetime.now()

    today_count = (
        db.query(Appointment)
        .filter(
            Appointment.appointment_datetime >= today_start,
            Appointment.appointment_datetime < today_end,
        )
        .count()
    )
    upcoming_count = (
        db.query(Appointment)
        .filter(
            Appointment.appointment_datetime > now,
            Appointment.status.in_(
                [AppointmentStatus.pending, AppointmentStatus.confirmed]
            ),
        )
        .count()
    )
    completed_count = (
        db.query(Appointment)
        .filter(Appointment.status == AppointmentStatus.completed)
        .count()
    )
    total_count = db.query(Appointment).count()

    return {
        "today": today_count,
        "upcoming": upcoming_count,
        "completed": completed_count,
        "total": total_count,
    }


@router.get("/", response_model=List[AppointmentResponse])
def list_appointments(
    date: Optional[str] = None,
    customer: Optional[str] = None,
    dog_name: Optional[str] = None,
    status: Optional[AppointmentStatus] = None,
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """List all appointments with optional filters (admin only)."""
    q = db.query(Appointment)

    if date:
        try:
            target_date = datetime.strptime(date, "%Y-%m-%d").date()
            q = q.filter(
                Appointment.appointment_datetime >= datetime.combine(target_date, time.min),
                Appointment.appointment_datetime < datetime.combine(target_date, time.min) + timedelta(days=1),
            )
        except ValueError:
            pass
    if customer:
        q = q.filter(Appointment.owner_name.ilike(f"%{customer}%"))
    if dog_name:
        q = q.filter(Appointment.dog_name.ilike(f"%{dog_name}%"))
    if status:
        q = q.filter(Appointment.status == status)

    return q.order_by(Appointment.appointment_datetime.desc()).all()


@router.patch("/{appointment_id}", response_model=AppointmentResponse)
def update_appointment_status(
    appointment_id: int,
    payload: AppointmentUpdate,
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Change the status of an appointment (admin only)."""
    record = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Appointment not found")
    record.status = payload.status
    db.commit()
    db.refresh(record)
    return record


@router.delete("/{appointment_id}", status_code=204)
def delete_appointment(
    appointment_id: int,
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Delete an appointment permanently (admin only)."""
    record = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Appointment not found")
    db.delete(record)
    db.commit()
