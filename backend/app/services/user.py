from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import uuid4

from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate, UserResponse


class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_user(self, user_data: UserCreate) -> UserResponse:
        user = User(
            id=str(uuid4()),
            phone=user_data.phone,
            full_name=user_data.full_name,
            email=user_data.email,
            role=user_data.role.value,
            society_name=user_data.society_name,
            tower=user_data.tower,
            flat_number=user_data.flat_number,
            is_verified=False,
            is_active=True,
        )
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)
        return UserResponse.model_validate(user)

    async def get_current_user(self) -> UserResponse:
        user = await self.db.execute(select(User).where(User.id == "demo-user-id"))
        user = user.scalar_one_or_none()
        if not user:
            user = User(
                id="demo-user-id",
                phone="+919876543210",
                full_name="Demo Resident",
                email="demo@societyhub.in",
                role="resident",
                society_name="Sunrise Apartments",
                tower="A",
                flat_number="101",
                is_verified=True,
                is_active=True,
            )
            self.db.add(user)
            await self.db.commit()
            await self.db.refresh(user)
        return UserResponse.model_validate(user)

    async def update_current_user(self, user_data: UserUpdate) -> UserResponse:
        user = await self.get_current_user()
        db_user = await self.db.execute(select(User).where(User.id == user.id))
        db_user = db_user.scalar_one()
        
        update_data = user_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user, field, value)
        
        await self.db.commit()
        await self.db.refresh(db_user)
        return UserResponse.model_validate(db_user)