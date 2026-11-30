from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List, Optional
from uuid import UUID

from app.database.session import get_db
from app.models.community import Cluster, Society, Building, Flat, SocietyInvitationCode
from app.schemas.community import (
    ClusterCreate,
    ClusterResponse,
    SocietyCreate,
    SocietyResponse,
    SocietyUpdate,
    BuildingCreate,
    BuildingResponse,
    FlatCreate,
    FlatResponse,
    InvitationCodeCreate,
    InvitationCodeResponse,
)

router = APIRouter()


# Cluster endpoints
@router.post("/clusters", response_model=ClusterResponse, status_code=status.HTTP_201_CREATED)
async def create_cluster(
    cluster_data: ClusterCreate,
    db: AsyncSession = Depends(get_db),
):
    cluster = Cluster(**cluster_data.model_dump())
    db.add(cluster)
    await db.commit()
    await db.refresh(cluster)
    return cluster


@router.get("/clusters", response_model=List[ClusterResponse])
async def list_clusters(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Cluster).where(Cluster.is_active == True).offset(skip).limit(limit)
    )
    return result.scalars().all()


@router.get("/clusters/{cluster_id}", response_model=ClusterResponse)
async def get_cluster(
    cluster_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Cluster).where(Cluster.id == cluster_id))
    cluster = result.scalar_one_or_none()
    if not cluster:
        raise HTTPException(status_code=404, detail="Cluster not found")
    return cluster


# Society endpoints
@router.post("/societies", response_model=SocietyResponse, status_code=status.HTTP_201_CREATED)
async def create_society(
    society_data: SocietyCreate,
    db: AsyncSession = Depends(get_db),
):
    cluster = await db.execute(select(Cluster).where(Cluster.id == society_data.cluster_id))
    if not cluster.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Cluster not found")

    society = Society(**society_data.model_dump())
    db.add(society)
    await db.commit()
    await db.refresh(society)
    return society


@router.get("/societies", response_model=List[SocietyResponse])
async def list_societies(
    cluster_id: Optional[UUID] = None,
    city: Optional[str] = None,
    state: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    query = select(Society).where(Society.is_active == True)
    
    if cluster_id:
        query = query.where(Society.cluster_id == cluster_id)
    if city:
        query = query.where(Society.city.ilike(f"%{city}%"))
    if state:
        query = query.where(Society.state.ilike(f"%{state}%"))
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/societies/{society_id}", response_model=SocietyResponse)
async def get_society(
    society_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Society).where(Society.id == society_id))
    society = result.scalar_one_or_none()
    if not society:
        raise HTTPException(status_code=404, detail="Society not found")
    return society


@router.patch("/societies/{society_id}", response_model=SocietyResponse)
async def update_society(
    society_id: UUID,
    society_data: SocietyUpdate,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Society).where(Society.id == society_id))
    society = result.scalar_one_or_none()
    if not society:
        raise HTTPException(status_code=404, detail="Society not found")

    update_data = society_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(society, field, value)

    await db.commit()
    await db.refresh(society)
    return society


# Building endpoints
@router.post("/buildings", response_model=BuildingResponse, status_code=status.HTTP_201_CREATED)
async def create_building(
    building_data: BuildingCreate,
    db: AsyncSession = Depends(get_db),
):
    society = await db.execute(select(Society).where(Society.id == building_data.society_id))
    if not society.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Society not found")

    building = Building(**building_data.model_dump())
    db.add(building)
    await db.commit()
    await db.refresh(building)
    return building


@router.get("/societies/{society_id}/buildings", response_model=List[BuildingResponse])
async def list_buildings(
    society_id: UUID,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    society = await db.execute(select(Society).where(Society.id == society_id))
    if not society.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Society not found")

    result = await db.execute(
        select(Building)
        .where(Building.society_id == society_id, Building.is_active == True)
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()


@router.get("/buildings/{building_id}", response_model=BuildingResponse)
async def get_building(
    building_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Building).where(Building.id == building_id))
    building = result.scalar_one_or_none()
    if not building:
        raise HTTPException(status_code=404, detail="Building not found")
    return building


# Flat endpoints
@router.post("/flats", response_model=FlatResponse, status_code=status.HTTP_201_CREATED)
async def create_flat(
    flat_data: FlatCreate,
    db: AsyncSession = Depends(get_db),
):
    building = await db.execute(select(Building).where(Building.id == flat_data.building_id))
    if not building.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Building not found")

    flat = Flat(**flat_data.model_dump())
    db.add(flat)
    await db.commit()
    await db.refresh(flat)
    return flat


@router.get("/buildings/{building_id}/flats", response_model=List[FlatResponse])
async def list_flats(
    building_id: UUID,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    building = await db.execute(select(Building).where(Building.id == building_id))
    if not building.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Building not found")

    result = await db.execute(
        select(Flat)
        .where(Flat.building_id == building_id, Flat.is_active == True)
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()


@router.get("/flats/{flat_id}", response_model=FlatResponse)
async def get_flat(
    flat_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Flat).where(Flat.id == flat_id))
    flat = result.scalar_one_or_none()
    if not flat:
        raise HTTPException(status_code=404, detail="Flat not found")
    return flat


# Invitation code endpoints
@router.post("/invitation-codes", response_model=InvitationCodeResponse, status_code=status.HTTP_201_CREATED)
async def create_invitation_code(
    code_data: InvitationCodeCreate,
    db: AsyncSession = Depends(get_db),
):
    society = await db.execute(select(Society).where(Society.id == code_data.society_id))
    if not society.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Society not found")

    if code_data.flat_id:
        flat = await db.execute(select(Flat).where(Flat.id == code_data.flat_id))
        if not flat.scalar_one_or_none():
            raise HTTPException(status_code=404, detail="Flat not found")

    import secrets
    code = secrets.token_urlsafe(8).upper()[:12]
    
    invitation = SocietyInvitationCode(
        society_id=code_data.society_id,
        flat_id=code_data.flat_id,
        code=code,
        max_uses=code_data.max_uses,
        expires_at=code_data.expires_at,
    )
    db.add(invitation)
    await db.commit()
    await db.refresh(invitation)
    return invitation


@router.get("/societies/{society_id}/invitation-codes", response_model=List[InvitationCodeResponse])
async def list_invitation_codes(
    society_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    society = await db.execute(select(Society).where(Society.id == society_id))
    if not society.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Society not found")

    result = await db.execute(
        select(SocietyInvitationCode).where(SocietyInvitationCode.society_id == society_id)
    )
    return result.scalars().all()


@router.post("/invitation-codes/validate", response_model=InvitationCodeResponse)
async def validate_invitation_code(
    code: str,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(SocietyInvitationCode).where(
            SocietyInvitationCode.code == code,
            SocietyInvitationCode.is_active == True,
        )
    )
    invitation = result.scalar_one_or_none()
    
    if not invitation:
        raise HTTPException(status_code=404, detail="Invalid invitation code")
    
    if invitation.used_count >= invitation.max_uses:
        raise HTTPException(status_code=400, detail="Invitation code has been fully used")
    
    if invitation.expires_at and invitation.expires_at < func.now():
        raise HTTPException(status_code=400, detail="Invitation code has expired")
    
    return invitation