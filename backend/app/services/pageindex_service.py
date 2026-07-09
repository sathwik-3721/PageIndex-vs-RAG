import os
import json
from pageindex import PageIndexClient
from app.storage.file_storage import get_file_path, UPLOAD_DIR

def get_pi_client():
    api_key = os.getenv("PAGEINDEX_API_KEY")
    if not api_key:
        raise ValueError("PAGEINDEX_API_KEY environment variable is not set")
    return PageIndexClient(api_key=api_key)

def get_pi_meta_path(doc_id: str):
    return os.path.join(UPLOAD_DIR, f"{doc_id}_pi_meta.json")

def build_pageindex_index(doc_id: str) -> int:
    pdf_path = get_file_path(doc_id)
    client = get_pi_client()
    
    # Create document in PageIndex
    doc = client.submit_document(file_path=pdf_path)
    remote_doc_id = doc.get("doc_id")
    
    if not remote_doc_id:
        remote_doc_id = str(doc)
        
    if not remote_doc_id:
        # Fallback if unknown structure
        remote_doc_id = str(doc)
    
    # Store the mapping from our local doc_id to PageIndex's remote_doc_id
    with open(get_pi_meta_path(doc_id), "w") as f:
        json.dump({"remote_doc_id": remote_doc_id}, f)
        
    # We don't know page count easily without querying, return 1 as a placeholder
    return 1

def _get_remote_id(doc_id: str) -> str:
    meta_path = get_pi_meta_path(doc_id)
    if not os.path.exists(meta_path):
        return None
    with open(meta_path, "r") as f:
        meta = json.load(f)
        return meta.get("remote_doc_id")



import fitz
from app.storage.file_storage import get_file_path

def ask_pageindex_native(doc_id: str, question: str) -> dict:
    remote_doc_id = _get_remote_id(doc_id)
    if not remote_doc_id:
        return {"answer": "Document not found in PageIndex.", "context": []}
        
    client = get_pi_client()
    try:
        response = client.chat_completions(
            messages=[{"role": "user", "content": question}],
            doc_id=remote_doc_id,
            enable_citations=True
        )
        
        context = []
        answer = ""
        
        # Load local PDF for chunk extraction
        local_pdf_path = get_file_path(doc_id)
        pdf_doc = None
        if local_pdf_path:
            try:
                pdf_doc = fitz.open(local_pdf_path)
            except Exception as e:
                print(f"Failed to open local PDF: {e}")

        # Parse standard response
        if isinstance(response, dict):
            choices = response.get("choices")
            if choices and isinstance(choices, list) and len(choices) > 0:
                answer = choices[0].get("message", {}).get("content", "")
            
            citations = response.get("citations", [])
            if citations:
                for c in citations:
                    page_num = c.get("page", 0)
                    chunk_text = f"Synthesized reasoning from Page {page_num}"
                    if pdf_doc and page_num > 0 and page_num <= len(pdf_doc):
                        try:
                            extracted = pdf_doc.load_page(page_num - 1).get_text().strip()
                            if extracted:
                                # Show up to ~400 chars of the page to match RAG chunk sizing visually
                                chunk_text = extracted[:400] + ("..." if len(extracted) > 400 else "")
                        except Exception:
                            pass
                    
                    context.append({
                        "text": chunk_text,
                        "page_number": page_num,
                        "source_type": "page",
                        "score": 1.0
                    })
        else:
            choices = getattr(response, "choices", None)
            if choices and isinstance(choices, list) and len(choices) > 0:
                msg = getattr(choices[0], "message", None)
                if msg:
                    answer = getattr(msg, "content", "")
            
            citations = getattr(response, "citations", [])
            if citations:
                for c in citations:
                    page_num = getattr(c, "page", 0)
                    chunk_text = f"Synthesized reasoning from Page {page_num}"
                    if pdf_doc and page_num > 0 and page_num <= len(pdf_doc):
                        try:
                            extracted = pdf_doc.load_page(page_num - 1).get_text().strip()
                            if extracted:
                                chunk_text = extracted[:400] + ("..." if len(extracted) > 400 else "")
                        except Exception:
                            pass

                    context.append({
                        "text": chunk_text,
                        "page_number": page_num,
                        "source_type": "page",
                        "score": 1.0
                    })
                    
        if pdf_doc:
            pdf_doc.close()
            
        return {"answer": answer, "context": context}
    except Exception as e:
        print(f"Error calling PageIndex chat_completions: {e}")
        return {"answer": f"Error connecting to PageIndex API: {e}", "context": []}
