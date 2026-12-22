from sqlalchemy import inspect, text
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine, SessionLocal
from .models import Donation, User
from .routers import auth, donations, verification
from datetime import datetime, timedelta

Base.metadata.create_all(bind=engine)

# Lightweight SQLite migration for databases created by the earlier demo build.
def migrate_existing_database():
    inspector = inspect(engine)
    if "donations" in inspector.get_table_names():
        columns = {column["name"] for column in inspector.get_columns("donations")}
        with engine.begin() as connection:
            if "owner_user_id" not in columns:
                connection.execute(text("ALTER TABLE donations ADD COLUMN owner_user_id INTEGER"))
            if "claimed_by_user_id" not in columns:
                connection.execute(text("ALTER TABLE donations ADD COLUMN claimed_by_user_id INTEGER"))

migrate_existing_database()

app = FastAPI(title="ShareBite API", version="2.0.0", description="Role-separated food donation and NGO review API.")
app.add_middleware(CORSMiddleware,
                   allow_origins=["https://sharebite-laparathon-9yoljxee5-gulshan971s-projects.vercel.app",  "https://sharebite.vercel.app", "http://localhost:5173", "http://127.0.0.1:5173"],
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(auth.router)
app.include_router(donations.router)
app.include_router(verification.router)

@app.get("/")
def root(): return {"message": "ShareBite API is running", "docs": "/docs"}

@app.get("/api/health")
def health(): return {"status": "ok", "service": "ShareBite API"}

def seed_demo_data():
    db = SessionLocal()
    try:
        if db.query(Donation).count(): return
        now = datetime.utcnow()
        samples = [
            Donation(name="Fresh Veggie Meal Boxes", donor="GreenFork Cafe", category="Prepared meals", quantity=35, unit="meals", location="Hazratganj, Lucknow", description="Individually packed vegetable rice bowls and salad.", cooked_at=now-timedelta(hours=2), collect_before=now+timedelta(hours=2), storage_condition="Hot-held", storage_temperature=65, allergens="May contain nuts", hygiene_confirmed=1, safe_packaging_confirmed=1, status="Verified", verification_note="Sample listing for demonstration.", reviewed_by="ShareBite demo reviewer."),
            Donation(name="Bakery Surplus Bundle", donor="The Daily Crust", category="Bakery", quantity=24, unit="items", location="Gomti Nagar, Lucknow", description="Bread rolls and buns prepared this afternoon.", cooked_at=now-timedelta(hours=1), collect_before=now+timedelta(hours=3), storage_condition="Room temperature", storage_temperature=25, allergens="Wheat, gluten", hygiene_confirmed=1, safe_packaging_confirmed=1, status="Verified", verification_note="Sample listing for demonstration.", reviewed_by="ShareBite demo reviewer."),
            Donation(name="Community Event Lunch", donor="Unity Events", category="Prepared meals", quantity=50, unit="meals", location="Indira Nagar, Lucknow", description="Sealed vegetarian lunch packs.", cooked_at=now-timedelta(hours=1), collect_before=now+timedelta(hours=2), storage_condition="Hot-held", storage_temperature=63, allergens="Not specified", hygiene_confirmed=1, safe_packaging_confirmed=1, status="Pending NGO Review", verification_note="Awaiting NGO review.")]
        db.add_all(samples); db.commit()
    finally: db.close()

seed_demo_data()
