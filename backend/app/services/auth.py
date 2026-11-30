from datetime import datetime, timedelta
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from jose import jwt
import secrets

from app.core.config import settings
from app.models.user import User
from app.models.otp import OTPVerification
from app.schemas.auth import PhoneLoginResponse, OTPVerifyResponse, RefreshTokenResponse


class AuthService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def send_login_otp(self, phone: str) -> PhoneLoginResponse:
        normalized_phone = self._normalize_phone(phone)
        
        existing_otp = await self.db.execute(
            select(OTPVerification).where(
                OTPVerification.phone == normalized_phone,
                OTPVerification.expires_at > datetime.utcnow(),
                OTPVerification.is_used == False,
            )
        )
        existing = existing_otp.scalar_one_or_none()
        
        if existing:
            return PhoneLoginResponse(
                success=False,
                message="OTP already sent. Please wait before requesting a new one.",
                otp_sent=False,
            )

        otp_code = self._generate_otp()
        expires_at = datetime.utcnow() + timedelta(minutes=settings.OTP_EXPIRY_MINUTES)

        otp_record = OTPVerification(
            phone=normalized_phone,
            otp_code=otp_code,
            expires_at=expires_at,
            purpose="login",
        )
        self.db.add(otp_record)
        await self.db.commit()

        dev_otp = otp_code if settings.DEV_OTP_ENABLED else None

        return PhoneLoginResponse(
            success=True,
            message="OTP sent successfully",
            otp_sent=True,
            dev_otp=dev_otp,
        )

    async def verify_otp(self, phone: str, otp: str) -> OTPVerifyResponse:
        normalized_phone = self._normalize_phone(phone)

        otp_record = await self.db.execute(
            select(OTPVerification).where(
                OTPVerification.phone == normalized_phone,
                OTPVerification.otp_code == otp,
                OTPVerification.expires_at > datetime.utcnow(),
                OTPVerification.is_used == False,
            )
        )
        record = otp_record.scalar_one_or_none()

        if not record:
            return OTPVerifyResponse(
                success=False,
                message="Invalid or expired OTP",
            )

        record.is_used = True
        await self.db.commit()

        user = await self.db.execute(
            select(User).where(User.phone == normalized_phone)
        )
        user = user.scalar_one_or_none()

        if not user:
            user = User(
                phone=normalized_phone,
                full_name="New User",
                role="resident",
                is_verified=True,
            )
            self.db.add(user)
            await self.db.commit()
            await self.db.refresh(user)

        access_token = self._create_access_token(user.id)
        refresh_token = self._create_refresh_token(user.id)

        return OTPVerifyResponse(
            success=True,
            message="Login successful",
            access_token=access_token,
            refresh_token=refresh_token,
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            user={
                "id": str(user.id),
                "phone": user.phone,
                "full_name": user.full_name,
                "role": user.role,
                "is_verified": user.is_verified,
            },
        )

    async def refresh_tokens(self, refresh_token: str) -> RefreshTokenResponse:
        try:
            payload = jwt.decode(
                refresh_token,
                settings.SECRET_KEY,
                algorithms=[settings.JWT_ALGORITHM],
            )
            user_id = payload.get("sub")
            if not user_id:
                raise ValueError("Invalid token")

            user = await self.db.execute(select(User).where(User.id == user_id))
            user = user.scalar_one_or_none()
            if not user:
                raise ValueError("User not found")

            new_access_token = self._create_access_token(user.id)
            new_refresh_token = self._create_refresh_token(user.id)

            return RefreshTokenResponse(
                success=True,
                access_token=new_access_token,
                refresh_token=new_refresh_token,
                expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            )
        except Exception:
            return RefreshTokenResponse(
                success=False,
                access_token="",
                refresh_token="",
                expires_in=0,
            )

    def _normalize_phone(self, phone: str) -> str:
        phone = phone.strip()
        if not phone.startswith("+"):
            if phone.startswith("91") and len(phone) == 12:
                phone = "+" + phone
            elif len(phone) == 10:
                phone = "+91" + phone
        return phone

    def _generate_otp(self) -> str:
        if settings.DEV_OTP_ENABLED and settings.DEV_OTP_CODE:
            return settings.DEV_OTP_CODE
        return str(secrets.randbelow(10**settings.OTP_LENGTH)).zfill(settings.OTP_LENGTH)

    def _create_access_token(self, user_id: str) -> str:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        payload = {"sub": user_id, "exp": expire, "type": "access"}
        return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)

    def _create_refresh_token(self, user_id: str) -> str:
        expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        payload = {"sub": user_id, "exp": expire, "type": "refresh"}
        return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)