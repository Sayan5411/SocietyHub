from functools import lru_cache
from typing import List
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    ENVIRONMENT: str = "development"
    SECRET_KEY: str = Field(..., min_length=32)
    OTP_SECRET: str = Field(..., min_length=32)

    POSTGRES_USER: str = "societyhub"
    POSTGRES_PASSWORD: str = "societyhub_dev_password"
    POSTGRES_DB: str = "societyhub"
    POSTGRES_HOST: str = "localhost"
    POSTGRES_PORT: int = 5432

    REDIS_URL: str = "redis://localhost:6379/0"

    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    OTP_LENGTH: int = 6
    OTP_EXPIRY_MINUTES: int = 5
    OTP_RATE_LIMIT_WINDOW_MINUTES: int = 10
    OTP_MAX_ATTEMPTS: int = 3
    OTP_RESEND_COOLDOWN_SECONDS: int = 60

    DEV_OTP_ENABLED: bool = True
    DEV_OTP_CODE: str = "123456"

    SMS_PROVIDER: str = "mock"
    SMS_API_KEY: str = ""
    SMS_API_SECRET: str = ""
    SMS_SENDER_ID: str = "SCHUB"

    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = "noreply@societyhub.in"
    SMTP_FROM_NAME: str = "SocietyHub"

    STORAGE_PROVIDER: str = "local"
    LOCAL_STORAGE_PATH: str = "./storage"
    S3_ENDPOINT: str = ""
    S3_ACCESS_KEY: str = ""
    S3_SECRET_KEY: str = ""
    S3_BUCKET: str = ""
    S3_REGION: str = ""

    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""
    RAZORPAY_WEBHOOK_SECRET: str = ""
    PAYMENT_MODE: str = "mock"

    CUSTOMER_WEB_URL: str = "http://localhost:3000"
    PARTNER_PORTAL_URL: str = "http://localhost:3001"
    ADMIN_DASHBOARD_URL: str = "http://localhost:3002"
    API_BASE_URL: str = "http://localhost:8000/api/v1"

    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:3001,http://localhost:3002"

    WHATSAPP_PROVIDER: str = "mock"
    WHATSAPP_API_URL: str = ""
    WHATSAPP_API_TOKEN: str = ""
    WHATSAPP_PHONE_NUMBER_ID: str = ""

    ENABLE_CASH_ON_DELIVERY: bool = True
    ENABLE_SUBSCRIPTIONS: bool = True
    ENABLE_STICKY_NOTES: bool = True
    ENABLE_SERVICES: bool = True
    ENABLE_DEMAND_AGGREGATION: bool = True

    @property
    def DATABASE_URL(self) -> str:
        return f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    @property
    def CORS_ORIGINS_LIST(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()