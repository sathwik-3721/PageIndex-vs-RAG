const API_BASE_URL = "http://localhost:8000";

export const uploadFile = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) throw new Error("Upload failed");
  return response.json();
};

export const getDocuments = async () => {
  const response = await fetch(`${API_BASE_URL}/documents`);
  if (!response.ok) throw new Error("Failed to fetch documents");
  return response.json();
};

export const buildRagIndex = async (documentId: string) => {
  const response = await fetch(`${API_BASE_URL}/build/rag/${documentId}`, {
    method: "POST",
  });
  if (!response.ok) throw new Error("RAG build failed");
  return response.json();
};

export const buildPageIndex = async (documentId: string) => {
  const response = await fetch(`${API_BASE_URL}/build/pageindex/${documentId}`, {
    method: "POST",
  });
  if (!response.ok) throw new Error("PageIndex build failed");
  return response.json();
};

export const compareAsk = async (documentId: string, question: string) => {
  const response = await fetch(`${API_BASE_URL}/compare`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ document_id: documentId, question }),
  });
  if (!response.ok) throw new Error("Compare ask failed");
  return response.json();
};

export const askRag = async (documentId: string, question: string) => {
  const response = await fetch(`${API_BASE_URL}/ask/rag`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ document_id: documentId, question }),
  });
  if (!response.ok) throw new Error("RAG ask failed");
  return response.json();
};

export const askPageIndexNative = async (documentId: string, question: string) => {
  const response = await fetch(`${API_BASE_URL}/ask/pageindex_native`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ document_id: documentId, question }),
  });
  if (!response.ok) throw new Error("PageIndex ask failed");
  return response.json();
};

export const getPdfUrl = (documentId: string): string => {
  return `${API_BASE_URL}/documents/${documentId}/pdf`;
};
