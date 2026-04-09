from pydantic import BaseModel, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime

# --- User Schemas --- #
class UserBase(BaseModel):
    name: str
    email: EmailStr
    budget: Optional[float] = None
    travel_style: Optional[str] = None
    location: Optional[str] = None
    interests: List[str] = []

class UserCreate(UserBase):
    pass

class UserResponse(UserBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# --- Group Schemas --- #
class GroupBase(BaseModel):
    name: str
    focus_tags: List[str] = []

class GroupCreate(GroupBase):
    admin_id: int

class GroupResponse(GroupBase):
    id: int
    admin_id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

# --- PoolTrip Schemas --- #
class PoolTripBase(BaseModel):
    from_city: str
    to_city: str
    trip_date: datetime
    total_seats: int
    filled_seats: int = 0
    budget_per_seat: float
    trip_type: Optional[str] = None
    description: Optional[str] = None
    tags: List[str] = []

class PoolTripCreate(PoolTripBase):
    host_id: int

class PoolTripResponse(PoolTripBase):
    id: int
    host_id: int
    model_config = ConfigDict(from_attributes=True)

# --- Itinerary Schemas --- #
class ItineraryPlanRequest(BaseModel):
    destination: str
    days: int
    budget: Optional[float] = None
    interests: List[str] = []

class ItineraryResponse(BaseModel):
    itinerary: Dict[str, Any]

class SavedItineraryCreate(BaseModel):
    user_id: int
    destination: str
    itinerary_data: Dict[str, Any]

class SavedItineraryResponse(SavedItineraryCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)
