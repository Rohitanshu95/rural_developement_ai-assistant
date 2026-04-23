from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.document_service import document_service
import os
import shutil

router = APIRouter()

# Create temp directory if it doesn't exist
TEMP_DIR = "./temp_uploads"
os.makedirs(TEMP_DIR, exist_ok=True)

@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.endswith((".pdf", ".txt")):
        raise HTTPException(status_code=400, detail="Only .pdf and .txt files are supported.")
    
    file_path = os.path.join(TEMP_DIR, file.filename)
    
    try:
        # Save file temporarily
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Process and Index
        num_chunks = await document_service.process_and_index(file_path, file.filename)
        
        return {
            "message": f"Successfully indexed {file.filename}",
            "chunks": num_chunks
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Clean up temp file
        if os.path.exists(file_path):
            os.remove(file_path)
