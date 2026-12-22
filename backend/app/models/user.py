from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, Boolean
from ..database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)  # donor | ngo
    organization_name = Column(String(180), nullable=False)
    phone = Column(String(30), nullable=True)
    location = Column(String(240), nullable=True)
    registration_number = Column(String(100), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
