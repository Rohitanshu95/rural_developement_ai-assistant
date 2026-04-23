from typing import Optional
from datetime import datetime
from beanie import Document, Indexed
from pydantic import EmailStr, Field

class User(Document):
    full_name: str
    email: Indexed(EmailStr, unique=True)
    hashed_password: str
    phone_number: Optional[str] = None
    language: str = "en"
    role: str = "user"  # "user", "admin", "expert"
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "users"

    class Config:
        json_schema_extra = {
            "example": {
                "full_name": "Rahul Sharma",
                "email": "rahul@example.com",
                "phone_number": "+919876543210",
                "language": "or",
                "role": "user"
            }
        }
