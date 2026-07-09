# PageIndex vs RAG PoC

This is a lightweight comparison application that demonstrates the differences between Traditional Retrieval-Augmented Generation (RAG) and PageIndex-Based Retrieval using the same PDF, same questions, and the same LLM (via Gemini API).

## Features
- Upload a PDF and process it simultaneously for both chunk-based RAG and PageIndex retrieval.
- Side-by-side comparison of retrieved context, generated answers, citations, and retrieval latency.
- Visual PDF highlighting of retrieved chunks vs pages.

## Prerequisites
- Node.js (for frontend)
- Python 3.12+ (for backend)
- Gemini API Key

## Setup Instructions

### 1. Backend Setup
Navigate to the `backend` directory:
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate  # On Windows
pip install -r requirements.txt
```

Create a `.env` file in the `backend` directory and add your Gemini API Key:
```env
GEMINI_API_KEY=your_api_key_here
```

Start the FastAPI server:
```bash
uvicorn main:app --reload
```

### 2. Frontend Setup
Navigate to the `frontend` directory:
```bash
cd frontend
npm install
npm run dev
```

## Demo Scenarios
1. **Single-page fact**: "What is the operating voltage?" - Both approaches should perform similarly.
2. **Multi-page procedure**: "Explain the installation process." - RAG may retrieve fragmented chunks, while PageIndex retrieves contiguous pages.
3. **Table lookup**: "What are the supported configurations?" - Compare preservation of structured page context.
4. **Cross-reference**: "Which sections discuss battery maintenance?" - Show multi-page retrieval and citations.
