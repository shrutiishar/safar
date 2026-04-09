# Lead Engineer: Shruti Sharma
# SAFAR - Database Models

import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import relationship

from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    budget = Column(Float, nullable=True)
    travel_style = Column(String, nullable=True)
    location = Column(String, nullable=True)
    interests = Column(ARRAY(String), default=[])

    # Relationships
    pool_trips = relationship("PoolTrip", back_populates="host", cascade="all, delete")
    admin_groups = relationship("Group", back_populates="admin", cascade="all, delete")
    group_memberships = relationship("GroupMember", back_populates="user", cascade="all, delete")
    saved_itineraries = relationship("SavedItinerary", back_populates="user", cascade="all, delete")


class PoolTrip(Base):
    __tablename__ = "pool_trips"

    id = Column(Integer, primary_key=True, index=True)
    host_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    from_city = Column(String, nullable=False)
    to_city = Column(String, nullable=False)
    trip_date = Column(DateTime, nullable=False)
    total_seats = Column(Integer, nullable=False)
    filled_seats = Column(Integer, default=0)
    budget_per_seat = Column(Float, nullable=False)
    trip_type = Column(String, nullable=True)
    description = Column(String, nullable=True)
    tags = Column(ARRAY(String), default=[])

    # Relationships
    host = relationship("User", back_populates="pool_trips")


class Group(Base):
    __tablename__ = "groups"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    admin_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    focus_tags = Column(ARRAY(String), default=[])
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    admin = relationship("User", back_populates="admin_groups")
    members = relationship("GroupMember", back_populates="group", cascade="all, delete")


class GroupMember(Base):
    __tablename__ = "group_members"

    group_id = Column(Integer, ForeignKey("groups.id", ondelete="CASCADE"), primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    status = Column(String, default="pending")  # E.g., pending, active, left, banned

    # Relationships
    group = relationship("Group", back_populates="members")
    user = relationship("User", back_populates="group_memberships")


class SavedItinerary(Base):
    __tablename__ = "saved_itineraries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    destination = Column(String, nullable=False)
    itinerary_data = Column(JSONB, nullable=False)

    # Relationships
    user = relationship("User", back_populates="saved_itineraries")
