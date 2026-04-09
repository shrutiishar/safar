# Lead Engineer: Shruti Sharma
# SAFAR - Database Configuration

import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

# Load environment variables from .env if present
load_dotenv()

# PostgreSQL URL, e.g., postgresql://user:password@localhost/dbname
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost:5432/safar")

# Create engine
engine = create_engine(DATABASE_URL)

# Create sessionmaker for dependency injection
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for declarative models
Base = declarative_base()

def get_db():
    """
    Dependency to yield a database session.
    Automatically closes session after the request is complete.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
