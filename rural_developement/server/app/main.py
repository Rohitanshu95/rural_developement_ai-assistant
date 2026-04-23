import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.core.config import settings
from app.models.chat import ChatSession
from app.models.user import User

app = FastAPI(title=settings.APP_NAME)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    # Initialize MongoDB Client
    app.mongodb_client = AsyncIOMotorClient(settings.MONGODB_URL)
    app.db = app.mongodb_client[settings.DATABASE_NAME]
    
    # Initialize Beanie with models
    await init_beanie(
        database=app.db,
        document_models=[
            User,
            ChatSession
        ]
    )
    print(f"Connected to MongoDB: {settings.DATABASE_NAME}")

@app.get("/")
async def root():
    return {"message": "Welcome to Rural Development Assistant API", "status": "running"}

# Import and include routers here
from app.api.v1.api import api_router
app.include_router(api_router, prefix="/api/v1")
