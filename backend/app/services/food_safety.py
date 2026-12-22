from datetime import datetime, timezone

def validate_submission(cooked_at: datetime, collect_before: datetime, hygiene_confirmed: bool,
                        safe_packaging_confirmed: bool, storage_condition: str,
                        storage_temperature: float):
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    cooked = cooked_at.astimezone(timezone.utc).replace(tzinfo=None) if cooked_at.tzinfo else cooked_at
    collection = collect_before.astimezone(timezone.utc).replace(tzinfo=None) if collect_before.tzinfo else collect_before
    age_hours = (now - cooked).total_seconds() / 3600
    if age_hours < 0:
        raise ValueError("Cooking time cannot be in the future.")
    if age_hours > 6:
        raise ValueError("Food must be listed within 6 hours of cooking. This listing is outside the allowed window.")
    if collection <= now:
        raise ValueError("Collection deadline must be in the future.")
    if not hygiene_confirmed or not safe_packaging_confirmed:
        raise ValueError("Both hygiene and safe-packaging declarations are required.")
    if storage_condition == "Refrigerated" and storage_temperature > 5:
        raise ValueError("The declared refrigerated storage temperature is above 5°C. This donation cannot be submitted as refrigerated food.")
    if storage_condition == "Hot-held" and storage_temperature < 60:
        raise ValueError("The declared hot-holding temperature is below 60°C. This donation cannot be submitted as hot-held food.")
    return round(age_hours, 2)
