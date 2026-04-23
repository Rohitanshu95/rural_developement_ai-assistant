from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    # App Settings
    APP_NAME: str = "Rural Development Assistant API"
    DEBUG: bool = True
    
    # Database
    MONGODB_URL: str
    DATABASE_NAME: str
    
    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 43200
    
    # AI
    GEMINI_API_KEY: str
    GEMINI_MODEL: str = "gemini-1.5-flash"
    
    # Vector DB
    CHROMA_PERSIST_DIRECTORY: str = "./data/chroma"
    
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
