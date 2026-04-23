from fastapi import APIRouter, HTTPException, Depends, File, UploadFile, Form
from typing import List, Optional
from pydantic import BaseModel
from app.models.chat import ChatSession, ChatMessage
from app.services.ai_service import ai_service
from app.services.vector_store import vector_store
from datetime import datetime

router = APIRouter()

class ChatRequest(BaseModel):
    user_id: str
    assistant_id: str
    message: str
    session_id: Optional[str] = None

@router.post("/analyze-image")
async def analyze_image(
    file: UploadFile = File(...),
    user_id: str = Form(...),
    assistant_id: str = Form(...),
    session_id: Optional[str] = Form(None),
    prompt: Optional[str] = Form(None)
):
    # 1. Read file
    image_bytes = await file.read()
    mime_type = file.content_type

    # 2. Find or Create Session
    session = None
    if session_id:
        session = await ChatSession.get(session_id)
    
    if not session:
        session = ChatSession(user_id=user_id, assistant_id=assistant_id, messages=[])
        await session.insert()

    # 3. Add User Message
    user_msg = ChatMessage(type="user", content=prompt or f"[Image Uploaded: {file.filename}]")
    session.messages.append(user_msg)

    # 4. Analyze Image
    ai_response_text = await ai_service.analyze_image(
        mode=assistant_id,
        image_bytes=image_bytes,
        mime_type=mime_type,
        user_query=prompt or "Analyze this image and explain what you see."
    )

    # 5. Add AI Message
    ai_msg = ChatMessage(type="ai", content=ai_response_text)
    session.messages.append(ai_msg)
    
    # 6. Save Session
    session.updated_at = datetime.utcnow()
    await session.save()

    return {
        "session_id": str(session.id),
        "response": ai_response_text,
        "history": session.messages
    }

@router.post("/send")
async def send_message(request: ChatRequest):
    # 1. Find or Create Session
    session = None
    if request.session_id:
        session = await ChatSession.get(request.session_id)
    
    if not session:
        session = ChatSession(
            user_id=request.user_id,
            assistant_id=request.assistant_id,
            messages=[]
        )
        await session.insert()

    # 2. Add User Message
    user_msg = ChatMessage(type="user", content=request.message)
    session.messages.append(user_msg)
    
    # 3. Get Context from ChromaDB
    context_results = vector_store.query(request.message, n_results=2)
    context_text = ""
    if context_results and context_results['documents']:
        context_text = " ".join(context_results['documents'][0])

    # 4. Map history for AI service
    history_for_ai = [
        {"is_user": m.type == "user", "text": m.content}
        for m in session.messages[:-1]
    ]

    # 5. Generate AI Response
    ai_response_text = await ai_service.generate_response(
        mode=request.assistant_id,
        user_query=request.message,
        chat_history=history_for_ai,
        context=context_text
    )

    # 5. Add AI Message
    ai_msg = ChatMessage(type="ai", content=ai_response_text)
    session.messages.append(ai_msg)
    
    # 6. Save Session
    session.updated_at = datetime.utcnow()
    await session.save()

    return {
        "session_id": str(session.id),
        "response": ai_response_text,
        "history": session.messages
    }

@router.get("/history/{session_id}")
async def get_history(session_id: str):
    session = await ChatSession.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"history": session.messages}

from fastapi.responses import FileResponse
from fpdf import FPDF
import tempfile
import os

# ... (previous code)

@router.get("/generate-report/{session_id}")
async def generate_report(session_id: str):
    session = await ChatSession.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # 1. Generate Summary using AI
    history_text = "\n".join([f"{m.type.upper()}: {m.content}" for m in session.messages])
    summary_prompt = f"Summarize the following chat conversation between a rural user and an AI {session.assistant_id} assistant. Focus on the main problems discussed and the solutions provided. Keep it professional and concise.\n\n{history_text}"
    
    summary = await ai_service.generate_response(
        mode=session.assistant_id,
        user_query=summary_prompt,
        chat_history=[]
    )

    # 2. Create PDF
    pdf = FPDF()
    pdf.add_page()
    
    # Title
    pdf.set_font("Arial", 'B', 16)
    pdf.cell(0, 10, f"Rural AI Assistant - {session.assistant_id.capitalize()} Report", 0, 1, 'C')
    pdf.ln(5)
    
    # Meta Info
    pdf.set_font("Arial", '', 10)
    pdf.cell(0, 10, f"Date: {datetime.now().strftime('%d %b %Y, %I:%M %p')}", 0, 1)
    pdf.cell(0, 10, f"Session ID: {session_id}", 0, 1)
    pdf.ln(10)
    
    # Summary Section
    pdf.set_font("Arial", 'B', 12)
    pdf.set_fill_color(240, 240, 240)
    pdf.cell(0, 10, "Executive Summary", 0, 1, 'L', True)
    pdf.ln(2)
    pdf.set_font("Arial", '', 11)
    pdf.multi_cell(0, 8, summary)
    pdf.ln(10)
    
    # Detailed Transcript
    pdf.set_font("Arial", 'B', 12)
    pdf.cell(0, 10, "Full Conversation Transcript", 0, 1, 'L', True)
    pdf.ln(2)
    
    for msg in session.messages:
        pdf.set_font("Arial", 'B', 10)
        sender = "You" if msg.type == "user" else f"{session.assistant_id.capitalize()} Assistant"
        pdf.cell(0, 8, f"{sender} ({msg.time}):", 0, 1)
        pdf.set_font("Arial", '', 10)
        # Handle unicode or special chars if necessary, but FPDF Arial is limited.
        # Stripping complex chars for now to avoid errors.
        content = msg.content.encode('latin-1', 'replace').decode('latin-1')
        pdf.multi_cell(0, 6, content)
        pdf.ln(4)

    # 3. Save and Return
    temp_dir = tempfile.gettempdir()
    file_path = os.path.join(temp_dir, f"report_{session_id}.pdf")
    pdf.output(file_path)
    
    return FileResponse(
        file_path, 
        media_type="application/pdf", 
        filename=f"Rural_AI_Report_{session.assistant_id}_{datetime.now().strftime('%Y%m%d')}.pdf"
    )

@router.get("/generate-resume/{session_id}")
async def generate_resume(session_id: str):
    session = await ChatSession.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # 1. Extract Details using AI
    history_text = "\n".join([f"{m.type.upper()}: {m.content}" for m in session.messages])
    extraction_prompt = (
        "Extract the following details for a Bio-data from this chat history. "
        "If a detail is missing, put 'Not Provided'. Format the output as plain text with labels: "
        "NAME, CONTACT, EDUCATION, SKILLS, EXPERIENCE.\n\n"
        f"{history_text}"
    )
    
    details_text = await ai_service.generate_response(
        mode="job",
        user_query=extraction_prompt,
        chat_history=[]
    )

    # 2. Create PDF
    pdf = FPDF()
    pdf.add_page()
    
    # Title
    pdf.set_font("Arial", 'B', 20)
    pdf.cell(0, 15, "BIO-DATA / RESUME", 0, 1, 'C')
    pdf.ln(10)
    
    # Format the details
    pdf.set_font("Arial", '', 12)
    lines = details_text.split('\n')
    for line in lines:
        if ':' in line:
            label, value = line.split(':', 1)
            pdf.set_font("Arial", 'B', 12)
            pdf.cell(40, 10, f"{label.strip()}:", 0, 0)
            pdf.set_font("Arial", '', 12)
            pdf.multi_cell(0, 10, value.strip())
            pdf.ln(2)
        else:
            pdf.multi_cell(0, 10, line.strip())

    pdf.ln(20)
    pdf.set_font("Arial", 'I', 10)
    pdf.cell(0, 10, "Generated by Rural AI Job Assistant", 0, 1, 'C')

    # 3. Save and Return
    temp_dir = tempfile.gettempdir()
    file_path = os.path.join(temp_dir, f"resume_{session_id}.pdf")
    pdf.output(file_path)
    
    return FileResponse(
        file_path, 
        media_type="application/pdf", 
        filename=f"BioData_{datetime.now().strftime('%Y%m%d')}.pdf"
    )

@router.post("/request-human/{session_id}")
async def request_human(session_id: str):
    session = await ChatSession.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session.is_human_requested = True
    # Add a system message
    system_msg = ChatMessage(
        type="ai", 
        content="I have notified our human experts. A specialist will review our conversation and get back to you shortly. Please stay connected."
    )
    session.messages.append(system_msg)
    await session.save()
    
    return {"status": "success", "message": "Human expert requested"}

@router.get("/sessions/{user_id}")
async def list_sessions(user_id: str):
    sessions = await ChatSession.find(
        ChatSession.user_id == user_id
    ).sort("-updated_at").to_list()
    return sessions
