from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class OTPVerifyRequest(BaseModel):
    phone: str = Field(..., pattern=r"^\+?[1-9]\d{1,14}$", description="Phone number in E.164 format")
    otp: str = Field(..., min_length=4, max_length=8, description="OTP code")
    device_id: Optional[str] = None


class OTPVerifyResponse(BaseModel):
    success: bool
    message: str
    access_token: Optional[str] = None
    refresh_token: Optional[str] = None
    token_type: str = "bearer"
    expires_in: Optional[int] = None
    user: Optional[dict] = None