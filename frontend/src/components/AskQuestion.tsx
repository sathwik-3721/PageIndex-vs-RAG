import { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { compareAsk } from '../api/client';

export const AskQuestion = ({ docId, onResult, onLoading }: { docId: string, onResult: (data: any) => void, onLoading: (loading: boolean) => void }) => {
  const [question, setQuestion] = useState('');

  const askMutation = useMutation({
    mutationFn: () => compareAsk(docId, question),
    onSuccess: (data) => {
      onResult(data);
    },
  });

  useEffect(() => {
    onLoading(askMutation.isPending);
  }, [askMutation.isPending, onLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) {
      askMutation.mutate();
    }
  };

  return (
    <div className="p-6 bg-white border border-miracle-lightGrey/50 rounded-xl shadow-sm flex flex-col justify-between h-full">
      <div>
        <h2 className="text-lg font-bold text-miracle-darkBlue mb-1 uppercase tracking-wide">Execute Query</h2>
        <p className="text-sm text-miracle-darkGrey mb-6">Dispatch query to both RAG and PageIndex pipelines concurrently.</p>
        
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., What is the operating voltage?"
            className="flex-1 text-sm border-2 border-miracle-lightGrey/40 p-2.5 rounded-lg focus:outline-none focus:border-miracle-lightBlue bg-gray-50/50"
            disabled={askMutation.isPending}
          />
          <button 
            type="submit" 
            disabled={!question.trim() || askMutation.isPending}
            className="bg-miracle-lightBlue text-white font-semibold px-8 py-2.5 rounded-lg hover:bg-[#0092c7] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            {askMutation.isPending ? 'Executing...' : 'Run Query'}
          </button>
        </form>
      </div>
    </div>
  );
};
