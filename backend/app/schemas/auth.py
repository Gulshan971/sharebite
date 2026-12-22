import re
from pydantic import BaseModel, Field, field_validator
from typing import Literal, Optional

class RegisterIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)
    role: Literal["donor", "ngo"]
    organization_name: str = Field(min_length=2, max_length=180)
    phone: Optional[str] = Field(default=None, max_length=30)
    location: Optional[str] = Field(default=None, max_length=240)
    registration_number: Optional[str] = Field(default=None, max_length=100)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value):
        value = value.lower().strip()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Enter a valid email address.")
        return value

class LoginIn(BaseModel):
    email: str
    password: str

class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    organization_name: str
    phone: Optional[str] = None
    location: Optional[str] = None
    registration_number: Optional[str] = None
    class Config:
        from_attributes = True

class AuthOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
