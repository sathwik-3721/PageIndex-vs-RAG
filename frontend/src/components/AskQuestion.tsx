import { useState } from 'react';

export const AskQuestion = ({ onAsk }: { onAsk: (question: string) => void }) => {
  const [question, setQuestion] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) {
      onAsk(question);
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
          />
          <button 
            type="submit" 
            disabled={!question.trim()}
            className="bg-miracle-lightBlue text-white font-semibold px-8 py-2.5 rounded-lg hover:bg-[#0092c7] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            Run Query
          </button>
        </form>
      </div>
    </div>
  );
};
