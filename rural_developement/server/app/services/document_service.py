import os
from typing import List
from pypdf import PdfReader
from app.services.vector_store import vector_store
import uuid

class DocumentService:
    def __init__(self):
        self.chunk_size = 1000
        self.chunk_overlap = 100

    def extract_text_from_pdf(self, file_path: str) -> str:
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text

    def split_text(self, text: str) -> List[str]:
        chunks = []
        start = 0
        while start < len(text):
            end = start + self.chunk_size
            chunks.append(text[start:end])
            start += self.chunk_size - self.chunk_overlap
        return chunks

    async def process_and_index(self, file_path: str, filename: str):
        # 1. Extract Text
        if filename.endswith(".pdf"):
            text = self.extract_text_from_pdf(file_path)
        else:
            with open(file_path, "r", encoding="utf-8") as f:
                text = f.read()

        # 2. Split Text
        chunks = self.split_text(text)

        # 3. Prepare for Vector Store
        ids = [str(uuid.uuid4()) for _ in range(len(chunks))]
        metadatas = [{"source": filename, "chunk": i} for i in range(len(chunks))]
        
        # 4. Add to Vector Store
        vector_store.add_documents(
            documents=chunks,
            metadatas=metadatas,
            ids=ids
        )
        return len(chunks)

document_service = DocumentService()
