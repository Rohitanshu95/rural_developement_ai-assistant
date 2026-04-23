from typing import Optional
from pydantic import BaseModel, EmailStr

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenPayload(BaseModel):
    sub: Optional[str] = None

class UserAuth(BaseModel):
    email: EmailStr
    password: str

class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    phone_number: Optional[str] = None
    language: Optional[str] = "en"

class UserOut(BaseModel):
    id: str  # Beanie ID is a bit different, but let's use str for now
    email: EmailStr
    full_name: str
    role: str
    language: str

    class Config:
        from_attributes = True
