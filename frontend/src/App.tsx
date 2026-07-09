import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Upload } from './components/Upload';
import { AskQuestion } from './components/AskQuestion';
import { ComparisonDashboard } from './components/ComparisonDashboard';
import { getPdfUrl } from './api/client';

const queryClient = new QueryClient();

const EyeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
);

const CloseIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);

function App() {
  const [docId, setDocId] = useState<string | null>(null);
  const [question, setQuestion] = useState<string | null>(null);
  const [isQuerying, setIsQuerying] = useState(false);
  const [showPdfModal, setShowPdfModal] = useState(false);

  const handleUploadSuccess = (id: string) => {
    setDocId(id);
    setQuestion(null);
  };

  const handleAsk = (q: string) => {
    setQuestion(null); // Reset to force re-render if same question is asked
    setTimeout(() => {
      setQuestion(q);
      setIsQuerying(true);
    }, 10);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-miracle-white">
        {/* Header / Brand Bar */}
        <header className="bg-miracle-darkBlue text-miracle-white py-6 shadow-md border-b-4 border-miracle-lightBlue">
          <div className="max-w-7xl mx-auto px-6">
            <h1 className="text-3xl font-extrabold tracking-tight">
              PageIndex <span className="text-miracle-lightBlue">vs</span> Traditional RAG
            </h1>
            <p className="text-miracle-lightGrey mt-2 text-sm font-medium tracking-wide uppercase">
              Architecture Benchmark & Retrieval Telemetry
            </p>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-6 py-8 relative">
          
          {/* Controls Section (Upload & Ask side by side on large screens) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 relative">
            <Upload onUploadSuccess={handleUploadSuccess} />
            
            {docId ? (
              <div className="relative">
                <AskQuestion onAsk={handleAsk} />
                <button 
                  onClick={() => setShowPdfModal(true)} 
                  className="absolute top-6 right-6 flex items-center text-miracle-darkBlue bg-miracle-lightBlue/10 hover:bg-miracle-lightBlue/20 px-3 py-1.5 rounded-lg transition-colors font-semibold text-xs uppercase tracking-wide border border-miracle-lightBlue/30 shadow-sm"
                >
                  <EyeIcon className="w-4 h-4 mr-1.5" /> View PDF
                </button>
              </div>
            ) : (
              <div className="p-6 bg-miracle-lightGrey/10 border-2 border-dashed border-miracle-lightGrey/30 rounded-xl flex items-center justify-center text-miracle-darkGrey">
                Load a Source Document to initialize query engine.
              </div>
            )}
          </div>

          {/* Results Dashboard */}
          {docId && (
            <div className="h-[800px]">
              <ComparisonDashboard 
                docId={docId} 
                question={question} 
                onStreamingComplete={() => setIsQuerying(false)} 
              />
            </div>
          )}

          {/* PDF Preview Modal */}
          {showPdfModal && docId && (
            <div className="fixed inset-0 bg-white/70 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-8">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-full flex flex-col overflow-hidden relative animate-fade-in ring-1 ring-black/5">
                <div className="px-6 py-4 border-b bg-gray-50 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-miracle-darkBlue uppercase tracking-wider">Source Document</h3>
                  <button 
                    onClick={() => setShowPdfModal(false)} 
                    className="text-miracle-darkGrey hover:text-miracle-red hover:bg-red-50 p-2 rounded-full transition-colors"
                  >
                    <CloseIcon />
                  </button>
                </div>
                <div className="flex-1 w-full bg-gray-100">
                  <object
                    data={getPdfUrl(docId)}
                    type="application/pdf"
                    className="w-full h-full"
                  >
                    <div className="flex items-center justify-center h-full text-miracle-darkGrey p-6 text-center">
                      <p>Your browser does not support inline PDFs. <a href={getPdfUrl(docId)} className="text-miracle-lightBlue underline" target="_blank" rel="noreferrer">Click here to download it.</a></p>
                    </div>
                  </object>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </QueryClientProvider>
  );
}

export default App;
