from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from uuid import UUID


class ClusterCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    code: str = Field(..., min_length=2, max_length=20, pattern=r"^[A-Z0-9]+$")
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)


class ClusterResponse(BaseModel):
    id: UUID
    name: str
    code: str
    city: str
    state: str
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class SocietyCreate(BaseModel):
    cluster_id: UUID
    name: str = Field(..., min_length=2, max_length=150)
    display_name: Optional[str] = Field(None, max_length=150)
    address_line1: str = Field(..., min_length=5, max_length=200)
    address_line2: Optional[str] = Field(None, max_length=200)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    pincode: str = Field(..., pattern=r"^\d{6}$")
    landmark: Optional[str] = Field(None, max_length=200)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    delivery_cutoff_time: str = Field(default="22:00", pattern=r"^([01]\d|2[0-3]):([0-5]\d)$")
    delivery_start_time: str = Field(default="08:00", pattern=r"^([01]\d|2[0-3]):([0-5]\d)$")
    delivery_end_time: str = Field(default="12:00", pattern=r"^([01]\d|2[0-3]):([0-5]\d)$")


class SocietyUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=150)
    display_name: Optional[str] = Field(None, max_length=150)
    address_line1: Optional[str] = Field(None, min_length=5, max_length=200)
    address_line2: Optional[str] = Field(None, max_length=200)
    city: Optional[str] = Field(None, min_length=2, max_length=100)
    state: Optional[str] = Field(None, min_length=2, max_length=100)
    pincode: Optional[str] = Field(None, pattern=r"^\d{6}$")
    landmark: Optional[str] = Field(None, max_length=200)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_active: Optional[bool] = None
    delivery_cutoff_time: Optional[str] = Field(None, pattern=r"^([01]\d|2[0-3]):([0-5]\d)$")
    delivery_start_time: Optional[str] = Field(None, pattern=r"^([01]\d|2[0-3]):([0-5]\d)$")
    delivery_end_time: Optional[str] = Field(None, pattern=r"^([01]\d|2[0-3]):([0-5]\d)$")


class SocietyResponse(BaseModel):
    id: UUID
    cluster_id: UUID
    name: str
    display_name: Optional[str]
    address_line1: str
    address_line2: Optional[str]
    city: str
    state: str
    pincode: str
    landmark: Optional[str]
    latitude: Optional[float]
    longitude: Optional[float]
    is_active: bool
    delivery_cutoff_time: str
    delivery_start_time: str
    delivery_end_time: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class BuildingCreate(BaseModel):
    society_id: UUID
    name: str = Field(..., min_length=1, max_length=100)
    display_name: Optional[str] = Field(None, max_length=100)
    address_line1: Optional[str] = Field(None, max_length=200)
    floors: int = Field(default=0, ge=0)


class BuildingResponse(BaseModel):
    id: UUID
    society_id: UUID
    name: str
    display_name: Optional[str]
    address_line1: Optional[str]
    floors: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class FlatCreate(BaseModel):
    building_id: UUID
    flat_number: str = Field(..., min_length=1, max_length=20)
    floor: int = Field(default=0, ge=0)
    bhk: Optional[int] = Field(None, ge=0)
    area_sqft: Optional[int] = Field(None, ge=0)


class FlatResponse(BaseModel):
    id: UUID
    building_id: UUID
    flat_number: str
    floor: int
    bhk: Optional[int]
    area_sqft: Optional[int]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class InvitationCodeCreate(BaseModel):
    society_id: UUID
    flat_id: Optional[UUID] = None
    max_uses: int = Field(default=1, ge=1)
    expires_at: Optional[datetime] = None


class InvitationCodeResponse(BaseModel):
    id: UUID
    society_id: UUID
    code: str
    flat_id: Optional[UUID]
    created_by: Optional[UUID]
    max_uses: int
    used_count: int
    expires_at: Optional[datetime]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True