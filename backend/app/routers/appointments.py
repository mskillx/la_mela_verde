import math
from datetime import datetime, timedelta, time
from typing import Optional, List

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import and_, select, func
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..models.appointment import Appointment, AppointmentStatus
from ..models.service import Service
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
async def get_available_slots(
    date: str = Query(..., description="Date in YYYY-MM-DD format"),
    service_id: Optional[int] = Query(None, description="Service ID for duration-aware slots"),
    db: AsyncSession = Depends(get_db),
):
    try:
        target_date = datetime.strptime(date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")

    # Determine requested service duration
    duration_minutes = 60
    if service_id:
        service = await db.get(Service, service_id)
        if service:
            duration_minutes = service.duration_minutes

    hours_needed = max(1, math.ceil(duration_minutes / 60))

    day_start = datetime.combine(target_date, time.min)
    day_end = day_start + timedelta(days=1)

    # Fetch all active bookings with their service (to know how many hours each blocks)
    result = await db.execute(
        select(Appointment, Service)
        .outerjoin(Service, Appointment.service_id == Service.id)
        .where(
            and_(
                Appointment.appointment_datetime >= day_start,
                Appointment.appointment_datetime < day_end,
                Appointment.status.in_(
                    [AppointmentStatus.pending, AppointmentStatus.confirmed]
                ),
            )
        )
    )
    blocked_hours: set[int] = set()
    for apt, svc in result.all():
        apt_duration = svc.duration_minutes if svc else 60
        start_hour = apt.appointment_datetime.hour
        for i in range(max(1, math.ceil(apt_duration / 60))):
            blocked_hours.add(start_hour + i)

    # Build slot list — only emit slots where the full service fits in business hours
    total_end_minutes_for_label = lambda h: h * 60 + duration_minutes
    slots = []
    for hour in range(settings.BUSINESS_HOURS_START, settings.BUSINESS_HOURS_END):
        end_total = hour * 60 + duration_minutes
        end_hour = end_total // 60
        end_min = end_total % 60
        if end_hour > settings.BUSINESS_HOURS_END or (
            end_hour == settings.BUSINESS_HOURS_END and end_min > 0
        ):
            continue  # service overruns closing time

        available = all((hour + i) not in blocked_hours for i in range(hours_needed))
        slot_dt = datetime(target_date.year, target_date.month, target_date.day, hour, 0, 0)
        slots.append(
            {
                "datetime": slot_dt.isoformat(),
                "available": available,
                "label": f"{hour:02d}:00 – {end_hour:02d}:{end_min:02d}",
                "duration_minutes": duration_minutes,
            }
        )
    return slots


@router.post("/", response_model=AppointmentResponse, status_code=201)
async def create_appointment(payload: AppointmentCreate, db: AsyncSession = Depends(get_db)):
    dt = payload.appointment_datetime

    if dt.hour < settings.BUSINESS_HOURS_START or dt.hour >= settings.BUSINESS_HOURS_END:
        raise HTTPException(
            status_code=400,
            detail=f"Appointments are only available {settings.BUSINESS_HOURS_START}:00–{settings.BUSINESS_HOURS_END}:00",
        )

    # Validate service exists if provided
    if payload.service_id:
        service = await db.get(Service, payload.service_id)
        if not service:
            raise HTTPException(status_code=404, detail="Service not found")

    result = await db.execute(
        select(Appointment).where(
            and_(
                Appointment.appointment_datetime == dt,
                Appointment.status.in_(
                    [AppointmentStatus.pending, AppointmentStatus.confirmed]
                ),
            )
        )
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="This time slot is already booked")

    record = Appointment(**payload.model_dump())
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


# ── Admin endpoints ───────────────────────────────────────────────────────────

@router.get("/stats/dashboard")
async def get_dashboard_stats(
    admin: str = Depends(require_admin), db: AsyncSession = Depends(get_db)
):
    today = datetime.now().date()
    today_start = datetime.combine(today, time.min)
    today_end = today_start + timedelta(days=1)
    now = datetime.now()

    today_count = (await db.execute(
        select(func.count()).select_from(Appointment).where(
            Appointment.appointment_datetime >= today_start,
            Appointment.appointment_datetime < today_end,
        )
    )).scalar()

    upcoming_count = (await db.execute(
        select(func.count()).select_from(Appointment).where(
            Appointment.appointment_datetime > now,
            Appointment.status.in_([AppointmentStatus.pending, AppointmentStatus.confirmed]),
        )
    )).scalar()

    completed_count = (await db.execute(
        select(func.count()).select_from(Appointment).where(
            Appointment.status == AppointmentStatus.completed
        )
    )).scalar()

    total_count = (await db.execute(
        select(func.count()).select_from(Appointment)
    )).scalar()

    return {
        "today": today_count,
        "upcoming": upcoming_count,
        "completed": completed_count,
        "total": total_count,
    }


@router.get("/", response_model=List[AppointmentResponse])
async def list_appointments(
    date: Optional[str] = None,
    customer: Optional[str] = None,
    dog_name: Optional[str] = None,
    status: Optional[AppointmentStatus] = None,
    admin: str = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Appointment)

    if date:
        try:
            target_date = datetime.strptime(date, "%Y-%m-%d").date()
            stmt = stmt.where(
                Appointment.appointment_datetime >= datetime.combine(target_date, time.min),
                Appointment.appointment_datetime < datetime.combine(target_date, time.min) + timedelta(days=1),
            )
        except ValueError:
            pass
    if customer:
        stmt = stmt.where(Appointment.owner_name.ilike(f"%{customer}%"))
    if dog_name:
        stmt = stmt.where(Appointment.dog_name.ilike(f"%{dog_name}%"))
    if status:
        stmt = stmt.where(Appointment.status == status)

    result = await db.execute(stmt.order_by(Appointment.appointment_datetime.desc()))
    return result.scalars().all()


@router.patch("/{appointment_id}", response_model=AppointmentResponse)
async def update_appointment_status(
    appointment_id: int,
    payload: AppointmentUpdate,
    admin: str = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Appointment).where(Appointment.id == appointment_id))
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Appointment not found")
    record.status = payload.status
    await db.commit()
    await db.refresh(record)
    return record


@router.delete("/{appointment_id}", status_code=204)
async def delete_appointment(
    appointment_id: int,
    admin: str = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Appointment).where(Appointment.id == appointment_id))
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Appointment not found")
    await db.delete(record)
    await db.commit()
