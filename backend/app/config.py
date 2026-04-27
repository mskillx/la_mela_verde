from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    ADMIN_USERNAME: str = "admin"
    ADMIN_PASSWORD: str = "admin123"

    BUSINESS_HOURS_START: int = 9
    BUSINESS_HOURS_END: int = 18

    class Config:
        env_file = ".env"


settings = Settings()
