from sqlalchemy import Column, Integer, String, Text, DateTime, Float
from datetime import datetime, timezone
from ..database import Base

class Donation(Base):
    __tablename__ = "donations"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False)
    donor = Column(String(160), nullable=False)
    category = Column(String(80), nullable=False)
    quantity = Column(Integer, nullable=False)
    unit = Column(String(30), nullable=False)
    location = Column(String(240), nullable=False)
    description = Column(Text, default="")
    cooked_at = Column(DateTime, nullable=False)
    collect_before = Column(DateTime, nullable=False)
    storage_condition = Column(String(40), nullable=False)
    storage_temperature = Column(Float, nullable=False)
    allergens = Column(String(400), default="Not specified")
    photo_path = Column(String(400), nullable=True)
    hygiene_confirmed = Column(Integer, default=0)
    safe_packaging_confirmed = Column(Integer, default=0)
    status = Column(String(40), default="Pending NGO Review")
    verification_note = Column(Text, default="Awaiting NGO review")
    reviewed_by = Column(String(160), nullable=True)
    claimed_by = Column(String(160), nullable=True)
    owner_user_id = Column(Integer, nullable=True, index=True)
    claimed_by_user_id = Column(Integer, nullable=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
