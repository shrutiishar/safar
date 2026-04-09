from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

import models
import schemas
from database import engine, get_db
from agent import plan_trip

# Create database tables if they don't exist
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="SAFAR Backend", description="Travel pooling and AI itinerary API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev, allow all. In production restrict this.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to SAFAR API"}

# --- Users ---
@app.post("/users/", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    new_user = models.User(**user.model_dump())
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.get("/users/{user_id}", response_model=schemas.UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# --- Pool Trips ---
@app.post("/trips/", response_model=schemas.PoolTripResponse, status_code=status.HTTP_201_CREATED)
def create_trip(trip: schemas.PoolTripCreate, db: Session = Depends(get_db)):
    # Verify host exists
    host = db.query(models.User).filter(models.User.id == trip.host_id).first()
    if not host:
        raise HTTPException(status_code=404, detail="Host user not found")
    new_trip = models.PoolTrip(**trip.model_dump())
    db.add(new_trip)
    db.commit()
    db.refresh(new_trip)
    return new_trip

@app.get("/trips/", response_model=List[schemas.PoolTripResponse])
def get_trips(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    trips = db.query(models.PoolTrip).offset(skip).limit(limit).all()
    return trips

# --- Agentic AI Generation endpoint ---
@app.post("/api/plan-itinerary", response_model=schemas.ItineraryResponse)
async def plan_itinerary(request: schemas.ItineraryPlanRequest):
    """
    Triggers the Agentic AI microservice to dynamically generate an itinerary.
    """
    itinerary_data = await plan_trip(
        destination=request.destination,
        days=request.days,
        budget=request.budget or 1000.0,
        interests=request.interests
    )
    return {"itinerary": itinerary_data}
