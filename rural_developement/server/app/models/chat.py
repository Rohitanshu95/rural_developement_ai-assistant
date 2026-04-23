from typing import List, Optional
from datetime import datetime
from beanie import Document, Link
from pydantic import BaseModel, Field

class ChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(datetime.utcnow().timestamp()))
    type: str  # "user" or "ai"
    content: str
    time: str = Field(default_factory=lambda: datetime.now().strftime("%I:%M %p"))

class ChatSession(Document):
    user_id: str
    assistant_id: str  # "health", "agri", "edu", "job"
    messages: List[ChatMessage] = []
    is_human_requested: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "chat_sessions"
