from typing import Optional
from pydantic import model_validator
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: Optional[str] = None
    POSTGRES_USER: Optional[str] = None
    POSTGRES_PASSWORD: Optional[str] = None
    POSTGRES_DB: Optional[str] = None
    POSTGRES_HOST: str = "localhost"
    POSTGRES_PORT: int = 5432

    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    ADMIN_USERNAME: str = "admin"
    ADMIN_PASSWORD: str = "admin123"

    BUSINESS_HOURS_START: int = 9
    BUSINESS_HOURS_END: int = 18

    @model_validator(mode="after")
    def derive_database_url(self) -> "Settings":
        if self.DATABASE_URL is None:
            if self.POSTGRES_USER and self.POSTGRES_PASSWORD and self.POSTGRES_DB:
                self.DATABASE_URL = (
                    f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}"
                    f"@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
                )
            else:
                raise ValueError(
                    "Either DATABASE_URL or POSTGRES_USER, POSTGRES_PASSWORD, and POSTGRES_DB must be set"
                )
        return self

    class Config:
        env_file = ".env"


settings = Settings()
