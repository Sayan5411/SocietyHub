from typing import Optional, List
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.models.community import (
    Cluster,
    Society,
    Building,
    Flat,
    Household,
    HouseholdMember,
    SocietyInvitationCode,
)
from app.models.user import User
from app.schemas.community import (
    ClusterCreate,
    SocietyCreate,
    SocietyUpdate,
    BuildingCreate,
    FlatCreate,
    InvitationCodeCreate,
)


class CommunityService:
    def __init__(self, db: AsyncSession):
        self.db = db

    # Cluster methods
    async def create_cluster(self, data: ClusterCreate) -> Cluster:
        cluster = Cluster(**data.model_dump())
        self.db.add(cluster)
        await self.db.commit()
        await self.db.refresh(cluster)
        return cluster

    async def get_cluster(self, cluster_id: UUID) -> Optional[Cluster]:
        result = await self.db.execute(select(Cluster).where(Cluster.id == cluster_id))
        return result.scalar_one_or_none()

    async def list_clusters(self, skip: int = 0, limit: int = 100) -> List[Cluster]:
        result = await self.db.execute(
            select(Cluster).where(Cluster.is_active == True).offset(skip).limit(limit)
        )
        return result.scalars().all()

    # Society methods
    async def create_society(self, data: SocietyCreate) -> Society:
        society = Society(**data.model_dump())
        self.db.add(society)
        await self.db.commit()
        await self.db.refresh(society)
        return society

    async def get_society(self, society_id: UUID) -> Optional[Society]:
        result = await self.db.execute(select(Society).where(Society.id == society_id))
        return result.scalar_one_or_none()

    async def get_society_with_details(self, society_id: UUID) -> Optional[Society]:
        result = await self.db.execute(
            select(Society)
            .options(
                selectinload(Society.buildings).selectinload(Building.flats)
            )
            .where(Society.id == society_id)
        )
        return result.scalar_one_or_none()

    async def list_societies(
        self,
        cluster_id: Optional[UUID] = None,
        city: Optional[str] = None,
        state: Optional[str] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Society]:
        query = select(Society).where(Society.is_active == True)
        
        if cluster_id:
            query = query.where(Society.cluster_id == cluster_id)
        if city:
            query = query.where(Society.city.ilike(f"%{city}%"))
        if state:
            query = query.where(Society.state.ilike(f"%{state}%"))
        
        query = query.offset(skip).limit(limit)
        result = await self.db.execute(query)
        return result.scalars().all()

    async def update_society(self, society_id: UUID, data: SocietyUpdate) -> Optional[Society]:
        society = await self.get_society(society_id)
        if not society:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(society, field, value)
        
        await self.db.commit()
        await self.db.refresh(society)
        return society

    # Building methods
    async def create_building(self, data: BuildingCreate) -> Building:
        building = Building(**data.model_dump())
        self.db.add(building)
        await self.db.commit()
        await self.db.refresh(building)
        return building

    async def get_building(self, building_id: UUID) -> Optional[Building]:
        result = await self.db.execute(select(Building).where(Building.id == building_id))
        return result.scalar_one_or_none()

    async def list_buildings(self, society_id: UUID, skip: int = 0, limit: int = 100) -> List[Building]:
        result = await self.db.execute(
            select(Building)
            .where(Building.society_id == society_id, Building.is_active == True)
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()

    # Flat methods
    async def create_flat(self, data: FlatCreate) -> Flat:
        flat = Flat(**data.model_dump())
        self.db.add(flat)
        await self.db.commit()
        await self.db.refresh(flat)
        return flat

    async def get_flat(self, flat_id: UUID) -> Optional[Flat]:
        result = await self.db.execute(select(Flat).where(Flat.id == flat_id))
        return result.scalar_one_or_none()

    async def get_flat_with_household(self, flat_id: UUID) -> Optional[Flat]:
        result = await self.db.execute(
            select(Flat)
            .options(selectinload(Flat.households).selectinload(Household.members))
            .where(Flat.id == flat_id)
        )
        return result.scalar_one_or_none()

    async def list_flats(self, building_id: UUID, skip: int = 0, limit: int = 100) -> List[Flat]:
        result = await self.db.execute(
            select(Flat)
            .where(Flat.building_id == building_id, Flat.is_active == True)
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()

    # Household methods
    async def get_or_create_household(self, flat_id: UUID) -> Household:
        result = await self.db.execute(
            select(Household).where(Household.flat_id == flat_id, Household.is_active == True)
        )
        household = result.scalar_one_or_none()
        
        if not household:
            household = Household(flat_id=flat_id)
            self.db.add(household)
            await self.db.commit()
            await self.db.refresh(household)
        
        return household

    async def add_household_member(
        self,
        household_id: UUID,
        user_id: UUID,
        relationship: str = "self",
        is_primary: bool = False,
    ) -> HouseholdMember:
        if is_primary:
            await self.db.execute(
                select(HouseholdMember)
                .where(HouseholdMember.household_id == household_id, HouseholdMember.is_primary == True)
            )
            existing_primary = await self.db.scalar(
                select(HouseholdMember)
                .where(HouseholdMember.household_id == household_id, HouseholdMember.is_primary == True)
            )
            if existing_primary:
                existing_primary.is_primary = False
        
        member = HouseholdMember(
            household_id=household_id,
            user_id=user_id,
            relationship=relationship,
            is_primary=is_primary,
        )
        self.db.add(member)
        await self.db.commit()
        await self.db.refresh(member)
        return member

    async def get_user_household(self, user_id: UUID) -> Optional[Household]:
        result = await self.db.execute(
            select(Household)
            .join(HouseholdMember, Household.id == HouseholdMember.household_id)
            .where(HouseholdMember.user_id == user_id, Household.is_active == True)
        )
        return result.scalar_one_or_none()

    # Invitation code methods
    async def create_invitation_code(self, data: InvitationCodeCreate, created_by: Optional[UUID] = None) -> SocietyInvitationCode:
        import secrets
        code = secrets.token_urlsafe(8).upper()[:12]
        
        invitation = SocietyInvitationCode(
            society_id=data.society_id,
            flat_id=data.flat_id,
            code=code,
            created_by=created_by,
            max_uses=data.max_uses,
            expires_at=data.expires_at,
        )
        self.db.add(invitation)
        await self.db.commit()
        await self.db.refresh(invitation)
        return invitation

    async def validate_invitation_code(self, code: str) -> Optional[SocietyInvitationCode]:
        result = await self.db.execute(
            select(SocietyInvitationCode).where(
                SocietyInvitationCode.code == code,
                SocietyInvitationCode.is_active == True,
            )
        )
        invitation = result.scalar_one_or_none()
        
        if not invitation:
            return None
        
        if invitation.used_count >= invitation.max_uses:
            return None
        
        if invitation.expires_at and invitation.expires_at < func.now():
            return None
        
        return invitation

    async def use_invitation_code(self, code: str) -> Optional[SocietyInvitationCode]:
        invitation = await self.validate_invitation_code(code)
        if not invitation:
            return None
        
        invitation.used_count += 1
        await self.db.commit()
        await self.db.refresh(invitation)
        return invitation

    async def list_invitation_codes(self, society_id: UUID) -> List[SocietyInvitationCode]:
        result = await self.db.execute(
            select(SocietyInvitationCode).where(SocietyInvitationCode.society_id == society_id)
        )
        return result.scalars().all()