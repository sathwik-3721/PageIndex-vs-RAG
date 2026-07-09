import fitz  # PyMuPDF
from typing import List, Dict, Any

def extract_pages(pdf_path: str) -> List[Dict[str, Any]]:
    """
    Extracts text page by page from a PDF.
    Returns a list of dictionaries containing page_number and text.
    """
    pages = []
    try:
        doc = fitz.open(pdf_path)
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            text = page.get_text("text").strip()
            pages.append({
                "page_number": page_num + 1,
                "text": text
            })
    except Exception as e:
        print(f"Error parsing PDF: {e}")
    return pages
