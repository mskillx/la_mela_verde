"""Seed the database with the initial admin user on first startup."""
from sqlalchemy.orm import Session
from app.database import engine
from app.models.admin_user import AdminUser
from app.utils.auth import get_password_hash
from app.config import settings


def seed() -> None:
    with Session(engine) as db:
        existing = db.query(AdminUser).filter(AdminUser.username == settings.ADMIN_USERNAME).first()
        if not existing:
            admin = AdminUser(
                username=settings.ADMIN_USERNAME,
                hashed_password=get_password_hash(settings.ADMIN_PASSWORD),
            )
            db.add(admin)
            db.commit()
            print(f"Admin user '{settings.ADMIN_USERNAME}' created.")
        else:
            print(f"Admin user '{settings.ADMIN_USERNAME}' already exists — skipping.")


if __name__ == "__main__":
    seed()
