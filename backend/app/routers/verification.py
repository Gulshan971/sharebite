from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Donation, User
from ..schemas.donation import ReviewIn
from .donations import serialize
from .auth import get_current_user

router = APIRouter(prefix="/api/verification", tags=["Food verification"])

@router.get("/pending")
def pending_reviews(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "ngo":
        raise HTTPException(403, "Only NGO accounts can access pending reviews.")
    rows = db.query(Donation).filter(Donation.status == "Pending NGO Review").order_by(Donation.created_at.asc()).all()
    return [serialize(row) for row in rows]

@router.post("/{donation_id}/review")
def review_donation(donation_id: int, payload: ReviewIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "ngo":
        raise HTTPException(403, "Only NGO accounts can review donations.")
    row = db.query(Donation).filter(Donation.id == donation_id).first()
    if not row: raise HTTPException(404, "Donation not found.")
    if row.status != "Pending NGO Review": raise HTTPException(400, "This donation is not awaiting review.")
    row.reviewed_by = current_user.organization_name
    row.verification_note = payload.note
    if payload.decision == "approve": row.status = "Verified"
    elif payload.decision == "reject": row.status = "Rejected"
    else: row.status = "More Information Required"
    db.commit(); db.refresh(row)
    return serialize(row)
