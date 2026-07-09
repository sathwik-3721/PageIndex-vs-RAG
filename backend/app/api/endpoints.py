import time
import json
from fastapi import APIRouter, UploadFile, File, HTTPException, Query
from fastapi.responses import StreamingResponse, FileResponse
from app.models.schemas import UploadResponse, BuildResponse, AskRequest, AskResponse, CompareResponse
from app.storage.file_storage import save_uploaded_file, file_exists, list_documents, get_file_path
from app.services.rag_service import build_rag_index, retrieve_rag
from app.services.pageindex_service import build_pageindex_index, ask_pageindex_native
from app.services.llm_service import generate_answer

router = APIRouter()

@router.get("/documents")
async def get_documents_route():
    return {"documents": list_documents()}

@router.get("/documents/{document_id}/pdf")
async def get_document_pdf(document_id: str):
    if not file_exists(document_id):
        raise HTTPException(status_code=404, detail="Document not found.")
    pdf_path = get_file_path(document_id)
    return FileResponse(pdf_path, media_type="application/pdf")



@router.post("/upload", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    doc_id = save_uploaded_file(file)
    return UploadResponse(
        document_id=doc_id,
        filename=file.filename,
        message="File uploaded successfully."
    )

@router.post("/build/rag/{document_id}", response_model=BuildResponse)
async def build_rag(document_id: str):
    if not file_exists(document_id):
        raise HTTPException(status_code=404, detail="Document not found.")
    
    chunks_count = build_rag_index(document_id)
    return BuildResponse(
        document_id=document_id,
        status="success",
        chunks_count=chunks_count
    )

@router.post("/build/pageindex/{document_id}", response_model=BuildResponse)
async def build_pageindex(document_id: str):
    if not file_exists(document_id):
        raise HTTPException(status_code=404, detail="Document not found.")
    
    try:
        pages_count = build_pageindex_index(document_id)
        return BuildResponse(
            document_id=document_id,
            status="success",
            pages_count=pages_count
        )
    except Exception as e:
        error_msg = str(e)
        if "LimitReached" in error_msg or "InsufficientCredits" in error_msg:
            status_code = 429
        else:
            status_code = 500
        raise HTTPException(status_code=status_code, detail=f"PageIndex API Error: {error_msg}")

@router.post("/ask/rag", response_model=AskResponse)
async def ask_rag(request: AskRequest):
    start_time = time.time()
    context = retrieve_rag(request.document_id, request.question)
    answer, llm_latency = generate_answer(request.question, context)
    latency_ms = (time.time() - start_time) * 1000
    
    return AskResponse(
        answer=answer,
        context=context,
        latency_ms=latency_ms
    )



@router.post("/ask/pageindex_native", response_model=AskResponse)
async def ask_pageindex_native_route(request: AskRequest):
    start_time = time.time()
    result = ask_pageindex_native(request.document_id, request.question)
    latency_ms = (time.time() - start_time) * 1000
    
    return AskResponse(
        answer=result["answer"],
        context=result["context"],
        latency_ms=latency_ms
    )

@router.post("/compare", response_model=CompareResponse)
async def compare_approaches(request: AskRequest):
    rag_response = await ask_rag(request)
    pi_native_response = await ask_pageindex_native_route(request)
    
    return CompareResponse(
        question=request.question,
        rag=rag_response,
        pageindex_native=pi_native_response
    )
