# RAG vs PageIndex PoC -- Updated Development Plan

## Objective

Build a lightweight comparison application that demonstrates the
differences between **Traditional Retrieval-Augmented Generation (RAG)**
and **PageIndex-Based Retrieval** using the **same PDF**, **same
questions**, and **same LLM**.

The focus is **comparison**, not production readiness.

------------------------------------------------------------------------

# Primary Demonstration Goals

The application should help viewers understand:

-   How traditional chunk-based RAG works.
-   How PageIndex preserves page structure and metadata.
-   Why chunking can fragment context.
-   How page-level retrieval improves traceability.
-   The differences in retrieved context before answer generation.
-   Why page-level citations are easier to verify.
-   Where each approach performs well.

------------------------------------------------------------------------

# Success Criteria

For every question, the application displays:

-   Retrieved chunks (Traditional RAG)
-   Retrieved pages (PageIndex)
-   Generated answers
-   Citations
-   Retrieval latency
-   PDF source highlighting

The user should immediately understand *why* the answers differ.

------------------------------------------------------------------------

# Technology Stack (100% Free & Open Source)

## Frontend

-   React + Vite
-   TypeScript
-   Tailwind CSS
-   TanStack Query
-   React PDF / PDF.js

## Backend

-   Python 3.12+
-   FastAPI
-   Uvicorn
-   Pydantic v2

## PDF Processing

-   PyMuPDF
-   pdfplumber (optional)

## Embeddings

-   sentence-transformers
-   BAAI/bge-small-en-v1.5

## Vector Search

-   FAISS

## Local LLM

-   Ollama
-   Qwen2.5 7B Instruct (recommended)
-   Mistral 7B (optional)

## PageIndex

-   Official PageIndex implementation if practical.
-   Otherwise implement a simplified page-level retrieval preserving
    page boundaries and metadata.

------------------------------------------------------------------------

# Comparison-First Architecture

``` text
                Upload PDF
                     │
             Process Document
                     │
          ┌──────────┴──────────┐
          │                     │
     Traditional RAG       PageIndex
          │                     │
      Retrieve Context    Retrieve Context
          │                     │
      Generate Answer     Generate Answer
          └──────────┬──────────┘
                     │
          Side-by-Side Comparison
                     │
             PDF Source Highlight
                     │
            Metrics & Observations
```

------------------------------------------------------------------------

# Repository Structure

``` text
project/
├── frontend/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── services/
│   │   ├── models/
│   │   ├── storage/
│   │   └── utils/
│   └── main.py
├── docker-compose.yml
└── README.md
```

------------------------------------------------------------------------

# Backend Modules

## Upload Service

-   Upload PDF
-   Save locally
-   Generate document ID

## PDF Parser

Extract: - Page text - Page number - Metadata - Optional images/tables

## Traditional RAG

Pipeline: 1. Extract text 2. Chunk document (500 tokens, 100 overlap) 3.
Generate embeddings 4. Build FAISS index 5. Retrieve Top-K chunks 6.
Generate answer

## PageIndex

Pipeline: 1. Preserve pages 2. Generate page embeddings 3. Store page
metadata 4. Retrieve Top-K pages 5. Optional adjacent page expansion 6.
Generate answer with page citations

## Shared LLM Service

Use the same prompt template and same model for both pipelines.

------------------------------------------------------------------------

# API Endpoints

-   POST /upload
-   POST /build/rag/{document_id}
-   POST /build/pageindex/{document_id}
-   POST /ask/rag
-   POST /ask/pageindex
-   POST /compare

The compare endpoint executes both pipelines and returns: - Retrieved
context - Answer - Sources - Latency

------------------------------------------------------------------------

# React Pages

## 1. Upload

-   Upload PDF
-   Build indexes

## 2. Ask Question

-   Question textbox
-   Submit button

## 3. Comparison Dashboard

Two equal panels.

### Traditional RAG

-   Retrieved chunks
-   Answer
-   Citations
-   Retrieval time

### PageIndex

-   Retrieved pages
-   Answer
-   Citations
-   Retrieval time

## 4. PDF Viewer

Highlight: - Chunk locations for RAG - Complete pages for PageIndex

------------------------------------------------------------------------

# Demo Scenarios

## Scenario 1 -- Single-page fact

Question: "What is the operating voltage?"

Expected: Both approaches should perform similarly.

## Scenario 2 -- Multi-page procedure

Question: "Explain the installation process."

Expected: RAG may retrieve fragmented chunks. PageIndex should retrieve
contiguous pages.

## Scenario 3 -- Table lookup

Question: "What are the supported configurations?"

Expected: Compare preservation of structured page context.

## Scenario 4 -- Cross-reference

Question: "Which sections discuss battery maintenance?"

Expected: Show multi-page retrieval and citations.

------------------------------------------------------------------------

# Retrieval Visualization

Before showing answers, visualize retrieval.

Traditional RAG:

Question → Top 5 Chunks

PageIndex:

Question → Top 3 Pages

This explains why the generated answers differ.

------------------------------------------------------------------------

# Metrics

Display:

-   Retrieval latency
-   Number of chunks/pages
-   Retrieved page numbers
-   Context size
-   Citations

Keep metrics simple and descriptive.

------------------------------------------------------------------------

# Business Impact

Conclude the demo by explaining practical value.

Traditional RAG: - Fragmented context - Mixed citations - Harder
verification

PageIndex: - Better traceability - Page-level citations - Easier
auditing - Improved confidence for enterprise knowledge search

------------------------------------------------------------------------

# Development Roadmap

## Phase 1

-   PDF upload
-   PDF parsing
-   Store metadata

## Phase 2

-   Traditional RAG
-   Chunking
-   Embeddings
-   FAISS
-   Retrieval

## Phase 3

-   PageIndex
-   Page embeddings
-   Metadata
-   Retrieval

## Phase 4

-   Ollama integration
-   Shared prompts
-   Citation generation

## Phase 5

-   React comparison dashboard
-   PDF highlighting
-   Retrieval visualization
-   Metrics panel

## Phase 6

-   Demo scenarios
-   UI polish
-   Validation with multiple PDFs

------------------------------------------------------------------------

# Final Deliverables

The completed PoC should demonstrate:

-   Same document processed by both pipelines.
-   Same question answered by both systems.
-   Side-by-side retrieval comparison.
-   Chunk vs page visualization.
-   PDF highlighting.
-   Page-level citations.
-   Retrieval metrics.
-   Business value discussion.

The implementation should remain lightweight, local-only, and fully
based on free and open-source software while clearly illustrating the
strengths and trade-offs of Traditional RAG and PageIndex retrieval.
