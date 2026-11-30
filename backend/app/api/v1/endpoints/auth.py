from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel, Field
from typing import Optional

from app.database.session import get_db
from app.core.config import settings
from app.services.auth import AuthService
from app.schemas.auth import (
    PhoneLoginRequest,
    PhoneLoginResponse,
    OTPVerifyRequest,
    OTPVerifyResponse,
    RefreshTokenRequest,
    RefreshTokenResponse,
)

router = APIRouter()


@router.post("/login/phone", response_model=PhoneLoginResponse)
async def phone_login(
    request: PhoneLoginRequest,
    db: AsyncSession = Depends(get_db),
):
    auth_service = AuthService(db)
    result = await auth_service.send_login_otp(request.phone)
    return result


@router.post("/verify/otp", response_model=OTPVerifyResponse)
async def verify_otp(
    request: OTPVerifyRequest,
    db: AsyncSession = Depends(get_db),
):
    auth_service = AuthService(db)
    result = await auth_service.verify_otp(request.phone, request.otp)
    return result


@router.post("/refresh", response_model=RefreshTokenResponse)
async def refresh_token(
    request: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
):
    auth_service = AuthService(db)
    result = await auth_service.refresh_tokens(request.refresh_token)
    return result


@router.post("/logout")
async def logout(
    db: AsyncSession = Depends(get_db),
):
    return {"message": "Logged out successfully"}