from pydantic import BaseModel
from typing import List, Optional

class UploadResponse(BaseModel):
    document_id: str
    filename: str
    message: str

class BuildResponse(BaseModel):
    document_id: str
    status: str
    chunks_count: Optional[int] = None
    pages_count: Optional[int] = None

class AskRequest(BaseModel):
    document_id: str
    question: str

class RetrievedContext(BaseModel):
    text: str
    page_number: int
    source_type: str # "chunk" or "page"
    score: float

class AskResponse(BaseModel):
    answer: str
    context: List[RetrievedContext]
    latency_ms: float

class CompareResponse(BaseModel):
    question: str
    rag: AskResponse
    pageindex_native: AskResponse
