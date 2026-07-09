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



def ask_pageindex_native(doc_id: str, question: str) -> dict:
    remote_doc_id = _get_remote_id(doc_id)
    if not remote_doc_id:
        return {"answer": "Error: Document not found in PageIndex.", "context": []}
        
    client = get_pi_client()
    try:
        response = client.chat_completions(
            messages=[{"role": "user", "content": question}],
            doc_id=remote_doc_id,
            enable_citations=True
        )
        
        answer = ""
        context = []
        
        if isinstance(response, dict):
            if "choices" in response and len(response["choices"]) > 0:
                answer = response["choices"][0]["message"]["content"]
            else:
                answer = json.dumps(response)
                
            # Extract citations!
            citations = response.get("citations", [])
            for c in citations:
                context.append({
                    "text": f"Synthesized reasoning from Page {c.get('page')}",
                    "page_number": c.get("page", 0),
                    "source_type": "page",
                    "score": 1.0
                })
        else:
            if hasattr(response, "choices") and len(response.choices) > 0:
                answer = response.choices[0].message.content
            else:
                answer = str(response)
            
            if hasattr(response, "citations"):
                for c in getattr(response, "citations", []):
                    context.append({
                        "text": f"Synthesized reasoning from Page {getattr(c, 'page', 0)}",
                        "page_number": getattr(c, "page", 0),
                        "source_type": "page",
                        "score": 1.0
                    })
                    
        return {"answer": answer, "context": context}
    except Exception as e:
        print(f"Error calling PageIndex chat_completions: {e}")
        return {"answer": f"Error connecting to PageIndex API: {e}", "context": []}
