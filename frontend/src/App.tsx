import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Upload } from './components/Upload';
import { AskQuestion } from './components/AskQuestion';
import { ComparisonDashboard } from './components/ComparisonDashboard';

const queryClient = new QueryClient();

function App() {
  const [docId, setDocId] = useState<string | null>(null);
  const [compareData, setCompareData] = useState<any>(null);
  const [isQuerying, setIsQuerying] = useState(false);

  const handleUploadSuccess = (id: string) => {
    setDocId(id);
    setCompareData(null); // Reset compare data on new upload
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
        <main className="max-w-7xl mx-auto px-6 py-8">
          
          {/* Controls Section (Upload & Ask side by side on large screens) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Upload onUploadSuccess={handleUploadSuccess} />
            
            {docId ? (
              <AskQuestion docId={docId} onResult={setCompareData} onLoading={setIsQuerying} />
            ) : (
              <div className="p-6 bg-miracle-lightGrey/10 border-2 border-dashed border-miracle-lightGrey/30 rounded-xl flex items-center justify-center text-miracle-darkGrey">
                Load a Source Document to initialize query engine.
              </div>
            )}
          </div>

          {/* Results Dashboard */}
          {docId && (
            <ComparisonDashboard data={compareData} isLoading={isQuerying} />
          )}

        </main>
      </div>
    </QueryClientProvider>
  );
}

export default App;
