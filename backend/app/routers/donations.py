from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from pathlib import Path
import shutil, uuid
from ..database import get_db
from ..models import Donation, User
from ..schemas.donation import DonationOut
from ..services.food_safety import validate_submission
from .auth import get_current_user

router = APIRouter(prefix="/api/donations", tags=["Donations"])
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

@router.get("", response_model=list[DonationOut])
def list_donations(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    query = db.query(Donation)
    if current_user.role == "donor":
        query = query.filter(Donation.owner_user_id == current_user.id)
    return [serialize(row) for row in query.order_by(Donation.created_at.desc()).all()]

def serialize(row):
    data = {c.name: getattr(row, c.name) for c in row.__table__.columns}
    data["hygiene_confirmed"] = bool(data["hygiene_confirmed"])
    data["safe_packaging_confirmed"] = bool(data["safe_packaging_confirmed"])
    for key in ("cooked_at", "collect_before", "created_at"):
        if data.get(key) and data[key].tzinfo is None:
            data[key] = data[key].replace(tzinfo=timezone.utc)
    data["photo_url"] = f"/api/donations/{row.id}/photo" if row.photo_path else None
    return data

@router.post("", response_model=DonationOut)
async def create_donation(
    name: str = Form(...), category: str = Form(...), quantity: int = Form(...), unit: str = Form(...),
    location: str = Form(...), description: str = Form(""), cooked_at: datetime = Form(...),
    collect_before: datetime = Form(...), storage_condition: str = Form(...),
    storage_temperature: float = Form(...), allergens: str = Form("Not specified"),
    hygiene_confirmed: bool = Form(...), safe_packaging_confirmed: bool = Form(...),
    photo: UploadFile = File(...), db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)):
    if current_user.role != "donor":
        raise HTTPException(403, "Only donor accounts can create donations.")
    if quantity < 1:
        raise HTTPException(422, "Quantity must be at least 1.")
    try:
        validate_submission(cooked_at, collect_before, hygiene_confirmed, safe_packaging_confirmed,
                            storage_condition, storage_temperature)
    except ValueError as exc:
        raise HTTPException(400, str(exc))
    if photo.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(400, "Food photo must be JPG, PNG, or WEBP.")
    contents = await photo.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(400, "Food photo must be 5 MB or smaller.")
    suffix = Path(photo.filename or "food.jpg").suffix.lower() or ".jpg"
    if suffix not in {".jpg", ".jpeg", ".png", ".webp"}:
        suffix = ".jpg"
    filename = f"{uuid.uuid4().hex}{suffix}"
    destination = UPLOAD_DIR / filename
    destination.write_bytes(contents)
    photo_path = str(destination)
    cooked = cooked_at.astimezone(timezone.utc).replace(tzinfo=None) if cooked_at.tzinfo else cooked_at
    collect = collect_before.astimezone(timezone.utc).replace(tzinfo=None) if collect_before.tzinfo else collect_before
    row = Donation(name=name, donor=current_user.organization_name, owner_user_id=current_user.id,
        category=category, quantity=quantity, unit=unit, location=location, description=description,
        cooked_at=cooked, collect_before=collect, storage_condition=storage_condition,
        storage_temperature=storage_temperature, allergens=allergens, photo_path=photo_path,
        hygiene_confirmed=int(hygiene_confirmed), safe_packaging_confirmed=int(safe_packaging_confirmed),
        status="Pending NGO Review", verification_note="Awaiting NGO review")
    db.add(row); db.commit(); db.refresh(row)
    return serialize(row)

@router.get("/{donation_id}/photo")
def get_photo(donation_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    row = db.query(Donation).filter(Donation.id == donation_id).first()
    if not row or not row.photo_path or not Path(row.photo_path).exists():
        raise HTTPException(404, "Food photo not found.")
    if current_user.role == "donor" and row.owner_user_id != current_user.id:
        raise HTTPException(403, "You cannot access this donation photo.")
    return FileResponse(row.photo_path)

@router.patch("/{donation_id}/claim", response_model=DonationOut)
def claim_donation(donation_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "ngo":
        raise HTTPException(403, "Only NGO accounts can claim donations.")
    row = db.query(Donation).filter(Donation.id == donation_id).with_for_update().first()
    if not row: raise HTTPException(404, "Donation not found.")
    if row.status != "Verified": raise HTTPException(400, "Only NGO-reviewed donations can be claimed.")
    row.status = "Claimed"; row.claimed_by = current_user.organization_name; row.claimed_by_user_id = current_user.id
    db.commit(); db.refresh(row)
    return serialize(row)

@router.patch("/{donation_id}/collected", response_model=DonationOut)
def mark_collected(donation_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "donor":
        raise HTTPException(403, "Only donor accounts can mark collection complete.")
    row = db.query(Donation).filter(Donation.id == donation_id).first()
    if not row: raise HTTPException(404, "Donation not found.")
    if row.owner_user_id != current_user.id:
        raise HTTPException(403, "You can only update your own donations.")
    if row.status != "Claimed": raise HTTPException(400, "Only claimed donations can be marked collected.")
    row.status = "Collected"; db.commit(); db.refresh(row)
    return serialize(row)
