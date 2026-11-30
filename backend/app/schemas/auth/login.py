from pydantic import BaseModel, Field
from typing import Optional


class PhoneLoginRequest(BaseModel):
    phone: str = Field(..., pattern=r"^\+?[1-9]\d{1,14}$", description="Phone number in E.164 format")
    device_id: Optional[str] = Field(None, description="Optional device identifier")


class PhoneLoginResponse(BaseModel):
    success: bool
    message: str
    otp_sent: bool
    dev_otp: Optional[str] = None