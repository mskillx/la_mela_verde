from typing import List

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..models.service import Service
from ..schemas.service import ServiceCreate, ServiceUpdate, ServiceResponse
from ..utils.auth import decode_token

router = APIRouter(prefix="/services", tags=["services"])
security = HTTPBearer()


def require_admin(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> str:
    username = decode_token(credentials.credentials)
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return username


# ── Public ─────────────────────────────────────────────────────────────────────

@router.get("/", response_model=List[ServiceResponse])
async def list_services(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Service)
        .where(Service.is_active == True)  # noqa: E712
        .order_by(Service.sort_order, Service.id)
    )
    return result.scalars().all()


@router.get("/{service_id}", response_model=ServiceResponse)
async def get_service(service_id: int, db: AsyncSession = Depends(get_db)):
    service = await db.get(Service, service_id)
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service


# ── Admin ──────────────────────────────────────────────────────────────────────

@router.get("/admin/all", response_model=List[ServiceResponse])
async def list_all_services(
    admin: str = Depends(require_admin), db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Service).order_by(Service.sort_order, Service.id)
    )
    return result.scalars().all()


@router.post("/", response_model=ServiceResponse, status_code=201)
async def create_service(
    payload: ServiceCreate,
    admin: str = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    service = Service(**payload.model_dump())
    db.add(service)
    await db.commit()
    await db.refresh(service)
    return service


@router.put("/{service_id}", response_model=ServiceResponse)
async def update_service(
    service_id: int,
    payload: ServiceUpdate,
    admin: str = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    service = await db.get(Service, service_id)
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    for key, value in payload.model_dump().items():
        setattr(service, key, value)
    await db.commit()
    await db.refresh(service)
    return service


@router.delete("/{service_id}", status_code=204)
async def delete_service(
    service_id: int,
    admin: str = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    service = await db.get(Service, service_id)
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    await db.delete(service)
    await db.commit()
