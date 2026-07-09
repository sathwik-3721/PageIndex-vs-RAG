from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import router as api_router
from app.storage.file_storage import ensure_upload_dir

app = FastAPI(
    title="PageIndex vs RAG PoC",
    description="Comparison tool for Traditional RAG vs PageIndex Retrieval",
    version="0.1.0",
)

# Allow CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)

@app.on_event("startup")
def startup_event():
    ensure_upload_dir()

@app.get("/")
def read_root():
    return {"message": "Welcome to the PageIndex vs RAG PoC API!"}
