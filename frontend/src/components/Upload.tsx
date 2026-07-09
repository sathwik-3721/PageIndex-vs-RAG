import { useState, useRef, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { uploadFile, buildRagIndex, buildPageIndex, getDocuments } from '../api/client';

const ChevronDownIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m6 9 6 6 6-6"/></svg>
);

const LoaderIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
);

const CheckIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M20 6 9 17l-5-5"/></svg>
);

export const Upload = ({ onUploadSuccess }: { onUploadSuccess: (docId: string) => void }) => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string>('');
  const [selectedDoc, setSelectedDoc] = useState<string>('');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: docsData, isLoading: isLoadingDocs } = useQuery({
    queryKey: ['documents'],
    queryFn: getDocuments
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const uploadMutation = useMutation({
    mutationFn: uploadFile,
    onSuccess: async (data) => {
      setStatus('Initializing indices...');
      try {
        await Promise.all([
          buildRagIndex(data.document_id),
          buildPageIndex(data.document_id)
        ]);
        setStatus('Ready for queries.');
        if (file) onUploadSuccess(data.document_id);
      } catch (e) {
        setStatus('System Error: Index initialization failed');
      }
    },
    onError: () => setStatus('System Error: File upload failed')
  });

  const handleUpload = () => {
    if (file) uploadMutation.mutate(file);
  };

  const handleSelect = () => {
    if (selectedDoc) onUploadSuccess(selectedDoc);
  };

  const availableDocs = docsData?.documents?.filter((d: any) => d.has_rag && d.has_pageindex) || [];

  return (
    <div className="p-6 bg-white border border-miracle-lightGrey/50 rounded-xl shadow-sm flex flex-col justify-between">
      <div>
        <h2 className="text-lg font-bold text-miracle-darkBlue mb-1 uppercase tracking-wide">Load Source Document</h2>
        <p className="text-sm text-miracle-darkGrey mb-6">Select a PDF or choose a previously processed document.</p>
        
        <div className="flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch">
            <input 
              type="file" 
              accept=".pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="flex-1 text-sm border-2 border-miracle-lightGrey/40 p-2 rounded-lg focus:outline-none focus:border-miracle-lightBlue file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-miracle-lightBlue/10 file:text-miracle-darkBlue hover:file:bg-miracle-lightBlue/20 transition-all duration-200"
            />
            <button 
              onClick={handleUpload}
              disabled={!file || uploadMutation.isPending}
              className="bg-miracle-darkBlue text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-miracle-mediumBlue disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center min-w-[180px]"
            >
              {uploadMutation.isPending ? (
                <>
                  <LoaderIcon className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : 'Upload & Initialize'}
            </button>
          </div>
          
          {(isLoadingDocs || availableDocs.length > 0) && (
            <div className="flex flex-col sm:flex-row gap-3 items-stretch border-t pt-5 border-miracle-lightGrey/30 relative">
              <div className="flex-1 relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsOpen(!isOpen)}
                  className="w-full text-left text-sm border-2 border-miracle-lightGrey/40 p-2.5 rounded-lg focus:outline-none focus:border-miracle-lightBlue bg-white flex items-center justify-between transition-all duration-200 hover:border-miracle-lightBlue/50 shadow-sm"
                >
                  <span className={!selectedDoc ? "text-gray-500" : "text-miracle-darkBlue font-medium"}>
                    {isLoadingDocs ? (
                      <span className="flex items-center">Loading documents...</span>
                    ) : selectedDoc ? (
                      availableDocs.find((d: any) => d.id === selectedDoc)?.filename || `Document: ${selectedDoc.substring(0, 8)}...`
                    ) : (
                      '-- Select an existing document --'
                    )}
                  </span>
                  <ChevronDownIcon className={`w-4 h-4 text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Animated Dropdown Menu */}
                <div 
                  className={`absolute z-10 w-full mt-1 bg-white border border-miracle-lightGrey/40 rounded-lg shadow-lg overflow-hidden transition-all duration-200 origin-top ${isOpen ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-0 pointer-events-none'}`}
                >
                  <div className="max-h-60 overflow-y-auto">
                    {availableDocs.map((doc: any) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => {
                          setSelectedDoc(doc.id);
                          setIsOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 text-sm flex items-center justify-between transition-colors duration-150 ${selectedDoc === doc.id ? 'bg-miracle-lightBlue/10 text-miracle-darkBlue font-medium' : 'hover:bg-gray-50 text-gray-700'}`}
                      >
                        <span className="truncate pr-4">{doc.filename || doc.id}</span>
                        {selectedDoc === doc.id && <CheckIcon className="w-4 h-4 text-miracle-lightBlue shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button 
                onClick={handleSelect}
                disabled={!selectedDoc}
                className="bg-miracle-lightBlue text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-miracle-darkBlue disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm whitespace-nowrap"
              >
                Use Selected
              </button>
            </div>
          )}
        </div>
      </div>
      
      {status && (
        <div className="mt-5 text-sm font-medium text-miracle-mediumBlue bg-miracle-lightBlue/10 py-3 px-4 rounded-md border border-miracle-lightBlue/20 animate-fade-in flex items-center">
          {status.includes('failed') || status.includes('Error') || status.includes('Ready') ? null : <LoaderIcon className="w-4 h-4 mr-2 animate-spin text-miracle-lightBlue" />}
          {status}
        </div>
      )}
    </div>
  );
};
