import os
import pickle
import faiss
from sentence_transformers import SentenceTransformer
from app.storage.file_storage import get_file_path, UPLOAD_DIR
from app.services.pdf_parser import extract_pages

# Load the embedding model (this downloads the model on first run)
model = SentenceTransformer("BAAI/bge-small-en-v1.5")
EMBEDDING_DIM = 384 # Dimension of BAAI/bge-small-en-v1.5

def get_rag_index_path(doc_id: str):
    return os.path.join(UPLOAD_DIR, f"{doc_id}_rag.faiss")

def get_rag_meta_path(doc_id: str):
    return os.path.join(UPLOAD_DIR, f"{doc_id}_rag_meta.pkl")

def chunk_text(text: str, chunk_size=500, overlap=100) -> list[str]:
    # A simple token-approximate chunking (splitting by words)
    words = text.split()
    chunks = []
    i = 0
    while i < len(words):
        chunk = " ".join(words[i:i + chunk_size])
        chunks.append(chunk)
        i += (chunk_size - overlap)
    return chunks

def build_rag_index(doc_id: str) -> int:
    pdf_path = get_file_path(doc_id)
    pages = extract_pages(pdf_path)
    
    chunks_meta = []
    for page in pages:
        page_chunks = chunk_text(page["text"])
        for chunk in page_chunks:
            if chunk.strip():
                chunks_meta.append({
                    "text": chunk,
                    "page_number": page["page_number"]
                })
    
    if not chunks_meta:
        return 0

    texts = [meta["text"] for meta in chunks_meta]
    embeddings = model.encode(texts, normalize_embeddings=True)
    
    index = faiss.IndexFlatIP(EMBEDDING_DIM)
    index.add(embeddings)
    
    faiss.write_index(index, get_rag_index_path(doc_id))
    with open(get_rag_meta_path(doc_id), "wb") as f:
        pickle.dump(chunks_meta, f)
        
    return len(chunks_meta)

def retrieve_rag(doc_id: str, question: str, top_k=5) -> list[dict]:
    index_path = get_rag_index_path(doc_id)
    meta_path = get_rag_meta_path(doc_id)
    
    if not os.path.exists(index_path) or not os.path.exists(meta_path):
        return []
        
    index = faiss.read_index(index_path)
    with open(meta_path, "rb") as f:
        chunks_meta = pickle.load(f)
        
    q_emb = model.encode([question], normalize_embeddings=True)
    distances, indices = index.search(q_emb, top_k)
    
    results = []
    for dist, idx in zip(distances[0], indices[0]):
        if idx != -1:
            meta = chunks_meta[idx]
            results.append({
                "text": meta["text"],
                "page_number": meta["page_number"],
                "source_type": "chunk",
                "score": float(dist)
            })
    return results
