from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    RESIDENT = "resident"
    SUPPLIER = "supplier"
    TECHNICIAN = "technician"
    OPERATIONS_STAFF = "operations_staff"
    SOCIETY_ADMIN = "society_admin"
    SUPER_ADMIN = "super_admin"


class UserCreate(BaseModel):
    phone: str = Field(..., pattern=r"^\+?[1-9]\d{1,14}$")
    full_name: str = Field(..., min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    password: Optional[str] = Field(None, min_length=8, max_length=128)
    society_name: Optional[str] = None
    tower: Optional[str] = None
    flat_number: Optional[str] = None
    role: UserRole = UserRole.RESIDENT


class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    society_name: Optional[str] = None
    tower: Optional[str] = None
    flat_number: Optional[str] = None
    avatar_url: Optional[str] = None


class UserResponse(BaseModel):
    id: str
    phone: str
    full_name: str
    email: Optional[str]
    role: UserRole
    society_name: Optional[str]
    tower: Optional[str]
    flat_number: Optional[str]
    is_verified: bool
    is_active: bool
    avatar_url: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True