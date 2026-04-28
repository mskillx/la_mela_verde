"""Seed the database with the initial admin user and default services on first startup."""
import asyncio
from sqlalchemy import select
from app.database import SessionLocal
from app.models.admin_user import AdminUser
from app.models.service import Service
from app.utils.auth import get_password_hash
from app.config import settings


DEFAULT_SERVICES = [
    {
        "name": "Bath & Blow Dry",
        "description": "A thorough wash with premium, dog-safe products followed by a professional blow-dry. Your pup leaves clean, fresh, and fluffy.",
        "price": "25.00",
        "duration_minutes": 60,
        "emoji": "🛁",
        "color_scheme": "blue",
        "is_featured": False,
        "is_active": True,
        "sort_order": 1,
    },
    {
        "name": "Nail Trimming",
        "description": "Careful nail trimming and filing using professional-grade tools. Keeps your dog comfortable and prevents painful overgrowth.",
        "price": "15.00",
        "duration_minutes": 20,
        "emoji": "✂️",
        "color_scheme": "purple",
        "is_featured": False,
        "is_active": True,
        "sort_order": 2,
    },
    {
        "name": "Coat Treatment",
        "description": "Deep conditioning and de-shedding treatments to improve coat health, shine, and manageability. Tailored to breed and coat type.",
        "price": "20.00",
        "duration_minutes": 45,
        "emoji": "🪮",
        "color_scheme": "amber",
        "is_featured": False,
        "is_active": True,
        "sort_order": 3,
    },
    {
        "name": "Puppy Care",
        "description": "Gentle, patient grooming sessions designed for puppies experiencing their first groom. We build trust and positive associations from day one.",
        "price": "30.00",
        "duration_minutes": 45,
        "emoji": "🐶",
        "color_scheme": "rose",
        "is_featured": False,
        "is_active": True,
        "sort_order": 4,
    },
    {
        "name": "Full Grooming",
        "description": "Complete head-to-paw grooming: bath, blow-dry, breed-specific haircut, nail trim, ear cleaning, and paw balm treatment.",
        "price": "55.00",
        "duration_minutes": 120,
        "emoji": "✨",
        "color_scheme": "green",
        "is_featured": True,
        "is_active": True,
        "sort_order": 5,
    },
    {
        "name": "Training Workshop",
        "description": "Professional one-on-one dog handling and obedience workshops. Learn to communicate effectively with your dog and build a stronger bond.",
        "price": "45.00",
        "duration_minutes": 60,
        "emoji": "🎓",
        "color_scheme": "indigo",
        "is_featured": False,
        "is_active": True,
        "sort_order": 6,
    },
]


async def seed() -> None:
    async with SessionLocal() as db:
        # Seed admin user
        result = await db.execute(
            select(AdminUser).where(AdminUser.username == settings.ADMIN_USERNAME)
        )
        existing = result.scalar_one_or_none()
        if not existing:
            admin = AdminUser(
                username=settings.ADMIN_USERNAME,
                hashed_password=get_password_hash(settings.ADMIN_PASSWORD),
            )
            db.add(admin)
            await db.commit()
            print(f"Admin user '{settings.ADMIN_USERNAME}' created.")
        else:
            print(f"Admin user '{settings.ADMIN_USERNAME}' already exists — skipping.")

        # Seed default services
        existing_count_result = await db.execute(select(Service))
        if not existing_count_result.scalars().first():
            for svc_data in DEFAULT_SERVICES:
                db.add(Service(**svc_data))
            await db.commit()
            print(f"Seeded {len(DEFAULT_SERVICES)} default services.")
        else:
            print("Services already exist — skipping service seed.")


if __name__ == "__main__":
    asyncio.run(seed())
