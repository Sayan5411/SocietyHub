from sqlalchemy import String, Boolean, ForeignKey, Enum as SQLEnum, Index, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid

from app.database.base import Base, TimestampMixin


class Cluster(Base, TimestampMixin):
    __tablename__ = "clusters"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    code: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    societies: Mapped[list["Society"]] = relationship(back_populates="cluster")

    def __repr__(self):
        return f"<Cluster(id={self.id}, name={self.name})>"


class Society(Base, TimestampMixin):
    __tablename__ = "societies"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    cluster_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("clusters.id", ondelete="CASCADE"),
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    display_name: Mapped[str] = mapped_column(String(150), nullable=True)
    address_line1: Mapped[str] = mapped_column(String(200), nullable=False)
    address_line2: Mapped[str] = mapped_column(String(200), nullable=True)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    pincode: Mapped[str] = mapped_column(String(10), nullable=False)
    landmark: Mapped[str] = mapped_column(String(200), nullable=True)
    latitude: Mapped[float] = mapped_column(nullable=True)
    longitude: Mapped[float] = mapped_column(nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    delivery_cutoff_time: Mapped[str] = mapped_column(String(5), default="22:00", nullable=False)
    delivery_start_time: Mapped[str] = mapped_column(String(5), default="08:00", nullable=False)
    delivery_end_time: Mapped[str] = mapped_column(String(5), default="12:00", nullable=False)

    cluster: Mapped["Cluster"] = relationship(back_populates="societies")
    buildings: Mapped[list["Building"]] = relationship(back_populates="society")
    invitation_codes: Mapped[list["SocietyInvitationCode"]] = relationship(back_populates="society")

    __table_args__ = (
        Index("ix_societies_cluster_id", "cluster_id"),
        Index("ix_societies_city_state", "city", "state"),
    )

    def __repr__(self):
        return f"<Society(id={self.id}, name={self.name})>"


class Building(Base, TimestampMixin):
    __tablename__ = "buildings"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    society_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("societies.id", ondelete="CASCADE"),
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    display_name: Mapped[str] = mapped_column(String(100), nullable=True)
    address_line1: Mapped[str] = mapped_column(String(200), nullable=True)
    floors: Mapped[int] = mapped_column(default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    society: Mapped["Society"] = relationship(back_populates="buildings")
    flats: Mapped[list["Flat"]] = relationship(back_populates="building")

    __table_args__ = (
        Index("ix_buildings_society_id", "society_id"),
        UniqueConstraint("society_id", "name", name="uq_building_society_name"),
    )

    def __repr__(self):
        return f"<Building(id={self.id}, name={self.name})>"


class Flat(Base, TimestampMixin):
    __tablename__ = "flats"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    building_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("buildings.id", ondelete="CASCADE"),
        nullable=False,
    )
    flat_number: Mapped[str] = mapped_column(String(20), nullable=False)
    floor: Mapped[int] = mapped_column(default=0, nullable=False)
    bhk: Mapped[int] = mapped_column(default=0, nullable=True)
    area_sqft: Mapped[int] = mapped_column(default=0, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    building: Mapped["Building"] = relationship(back_populates="flats")
    households: Mapped[list["Household"]] = relationship(back_populates="flat")

    __table_args__ = (
        Index("ix_flats_building_id", "building_id"),
        UniqueConstraint("building_id", "flat_number", name="uq_flat_building_number"),
    )

    def __repr__(self):
        return f"<Flat(id={self.id}, flat_number={self.flat_number})>"


class Household(Base, TimestampMixin):
    __tablename__ = "households"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    flat_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("flats.id", ondelete="CASCADE"),
        nullable=False,
    )
    household_name: Mapped[str] = mapped_column(String(100), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    preferred_delivery_slot: Mapped[str] = mapped_column(String(50), default="morning", nullable=False)

    flat: Mapped["Flat"] = relationship(back_populates="households")
    members: Mapped[list["HouseholdMember"]] = relationship(back_populates="household")

    __table_args__ = (
        Index("ix_households_flat_id", "flat_id"),
    )

    def __repr__(self):
        return f"<Household(id={self.id}, flat_id={self.flat_id})>"


class HouseholdMember(Base, TimestampMixin):
    __tablename__ = "household_members"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    household_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("households.id", ondelete="CASCADE"),
        nullable=False,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    relationship: Mapped[str] = mapped_column(String(50), default="self", nullable=False)
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    household: Mapped["Household"] = relationship(back_populates="members")

    __table_args__ = (
        Index("ix_household_members_user_id", "user_id"),
        Index("ix_household_members_household_id", "household_id"),
        UniqueConstraint("household_id", "user_id", name="uq_household_member"),
    )

    def __repr__(self):
        return f"<HouseholdMember(id={self.id}, user_id={self.user_id})>"


class SocietyInvitationCode(Base, TimestampMixin):
    __tablename__ = "society_invitation_codes"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    society_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("societies.id", ondelete="CASCADE"),
        nullable=False,
    )
    code: Mapped[str] = mapped_column(String(20), unique=True, index=True, nullable=False)
    flat_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("flats.id", ondelete="SET NULL"),
        nullable=True,
    )
    created_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    max_uses: Mapped[int] = mapped_column(default=1, nullable=False)
    used_count: Mapped[int] = mapped_column(default=0, nullable=False)
    expires_at: Mapped[object] = mapped_column(nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    society: Mapped["Society"] = relationship(back_populates="invitation_codes")

    def __repr__(self):
        return f"<SocietyInvitationCode(id={self.id}, code={self.code})>"