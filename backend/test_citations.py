import os
import json
import asyncio
from dotenv import load_dotenv
from pageindex import PageIndexClient

load_dotenv()
api_key = os.getenv("PAGEINDEX_API_KEY")
client = PageIndexClient(api_key=api_key)

# We need a valid remote_doc_id to test this
meta_path = "d:\\PoC\\PageIndex-vs-RAG\\backend\\uploads\\d4067e95-8da8-469c-b4a4-a35aad217e9e_pi_meta.json"
if os.path.exists(meta_path):
    with open(meta_path, "r") as f:
        remote_doc_id = json.load(f).get("remote_doc_id")
    
    response = client.chat_completions(
        messages=[{"role": "user", "content": "What is the Virtual DOM?"}],
        doc_id=remote_doc_id,
        enable_citations=True
    )
    
    if isinstance(response, dict):
        citations = response.get("citations", [])
    else:
        citations = getattr(response, "citations", [])
        # Convert to dict if object
        if citations:
            citations = [dict(c) if hasattr(c, "keys") else c.__dict__ for c in citations]
            
    print(json.dumps(citations, indent=2))
else:
    print("Meta path not found")
