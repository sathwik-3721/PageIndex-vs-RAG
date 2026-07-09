import os
import shutil
import uuid
from fastapi import UploadFile

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")

def ensure_upload_dir():
    os.makedirs(UPLOAD_DIR, exist_ok=True)

def save_uploaded_file(file: UploadFile) -> str:
    """Save an uploaded file and return a unique document ID."""
    doc_id = str(uuid.uuid4())
    file_path = get_file_path(doc_id)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return doc_id

def get_file_path(doc_id: str) -> str:
    """Get the file path for a given document ID."""
    return os.path.join(UPLOAD_DIR, f"{doc_id}.pdf")

def file_exists(doc_id: str) -> bool:
    """Check if a file exists for a given document ID."""
    return os.path.exists(get_file_path(doc_id))

def list_documents() -> list:
    import glob
    files = glob.glob(os.path.join(UPLOAD_DIR, "*.pdf"))
    docs = []
    for f in files:
        doc_id = os.path.basename(f).replace(".pdf", "")
        has_rag = os.path.exists(os.path.join(UPLOAD_DIR, f"{doc_id}_rag.faiss"))
        has_pi = os.path.exists(os.path.join(UPLOAD_DIR, f"{doc_id}_pi_meta.json"))
        docs.append({
            "id": doc_id,
            "has_rag": has_rag,
            "has_pageindex": has_pi
        })
    return docs
