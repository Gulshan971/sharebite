from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class DonationOut(BaseModel):
    id: int
    name: str
    donor: str
    category: str
    quantity: int
    unit: str
    location: str
    description: str
    cooked_at: datetime
    collect_before: datetime
    storage_condition: str
    storage_temperature: float
    allergens: str
    photo_url: Optional[str] = None
    hygiene_confirmed: bool
    safe_packaging_confirmed: bool
    status: str
    verification_note: str
    reviewed_by: Optional[str] = None
    claimed_by: Optional[str] = None
    owner_user_id: Optional[int] = None
    claimed_by_user_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ReviewIn(BaseModel):
    decision: str = Field(pattern="^(approve|reject|request_info)$")
    note: str = Field(min_length=3, max_length=1000)
