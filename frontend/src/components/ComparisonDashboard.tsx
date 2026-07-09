import { useEffect, useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { askRag, askPageIndexNative } from '../api/client';

type ContextType = { text: string, page_number: number, source_type: string, score?: number };
type AskResponseType = { answer: string, context: ContextType[], latency_ms: number };

const LoaderIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
);

const Panel = ({
  title,
  data,
  isLoading,
  accentColor,
  accentClass,
  bgAccentClass
}: {
  title: string,
  data?: AskResponseType,
  isLoading?: boolean,
  accentColor: string,
  accentClass: string,
  bgAccentClass: string
}) => (
  <div className={`flex-1 bg-white border-2 rounded-xl flex flex-col overflow-hidden shadow-sm h-full`} style={{ borderColor: accentColor }}>
    {/* Panel Header */}
    <div className={`px-6 py-4 border-b flex items-center justify-between ${bgAccentClass}`}>
      <h3 className={`text-lg font-bold ${accentClass} uppercase tracking-wider`}>{title}</h3>
      {isLoading && <LoaderIcon className={`w-5 h-5 animate-spin ${accentClass}`} />}
    </div>

    <div className="p-6 flex flex-col gap-6 flex-1 overflow-y-auto custom-scrollbar">
      {isLoading && (!data || !data.answer) ? (
        <div className="flex-1 flex flex-col gap-6 animate-pulse">
           <div className="grid grid-cols-2 gap-4">
              <div className={`h-[72px] rounded-lg ${bgAccentClass} border`}></div>
              <div className={`h-[72px] rounded-lg ${bgAccentClass} border`}></div>
           </div>
           <div className="flex flex-col gap-2">
             <div className="h-5 w-40 bg-gray-200 rounded"></div>
             <div className="h-32 bg-gray-100 rounded-lg border border-miracle-lightGrey/30"></div>
           </div>
           <div className="flex flex-col gap-2 flex-1 mt-2">
             <div className="h-5 w-40 bg-gray-200 rounded"></div>
             <div className="h-24 bg-white border border-miracle-lightGrey/40 rounded-lg mt-2"></div>
             <div className="h-24 bg-white border border-miracle-lightGrey/40 rounded-lg mt-2"></div>
           </div>
        </div>
      ) : !data ? (
        <div className="flex-1 flex items-center justify-center text-miracle-darkGrey italic text-sm">
          Awaiting telemetry...
        </div>
      ) : (
        <>
          {/* Signature Element: Telemetry Metrics */}
          <div className={`grid grid-cols-2 gap-4 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
            <div className={`border rounded-lg p-3 ${bgAccentClass}`}>
              <div className="text-xs font-semibold text-miracle-darkGrey uppercase tracking-wide mb-1">Latency</div>
              <div className={`text-2xl font-black ${accentClass}`}>
                {isLoading ? '--' : data.latency_ms.toFixed(0)}<span className="text-sm font-medium ml-1 text-miracle-darkGrey">ms</span>
              </div>
            </div>
            <div className={`border rounded-lg p-3 ${bgAccentClass}`}>
              <div className="text-xs font-semibold text-miracle-darkGrey uppercase tracking-wide mb-1">Sources</div>
              <div className={`text-2xl font-black ${accentClass}`}>
                {isLoading ? '--' : data.context.length}
              </div>
            </div>
          </div>

          {/* Synthesized Output */}
          <div className="flex flex-col gap-2">
            <h4 className="text-sm font-bold text-miracle-black uppercase tracking-wide border-b pb-1">Synthesized Output</h4>
            <div className="text-sm text-miracle-black leading-relaxed bg-gray-50 p-4 rounded-lg border border-miracle-lightGrey/30 overflow-x-auto min-h-[120px]">
              <ReactMarkdown
                components={{
                  h1: ({node, ...props}) => <h1 className="text-xl font-bold mb-3 mt-4 first:mt-0" {...props} />,
                  h2: ({node, ...props}) => <h2 className="text-lg font-bold mb-2 mt-4 first:mt-0" {...props} />,
                  h3: ({node, ...props}) => <h3 className="text-md font-bold mb-2 mt-3" {...props} />,
                  p: ({node, ...props}) => <p className="mb-3 last:mb-0" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-3 space-y-1" {...props} />,
                  ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-3 space-y-1" {...props} />,
                  li: ({node, ...props}) => <li {...props} />,
                  a: ({node, ...props}) => <a className="text-miracle-lightBlue hover:underline font-medium" {...props} />,
                  strong: ({node, ...props}) => <strong className="font-bold text-miracle-darkBlue" {...props} />,
                  blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-miracle-lightBlue/50 pl-3 italic text-miracle-darkGrey my-3 bg-white py-1 pr-2 rounded-r-md" {...props} />,
                  code({node, inline, className, children, ...props}: any) {
                    return inline ? (
                      <code className="bg-gray-200 px-1.5 py-0.5 rounded text-sm font-mono text-miracle-red" {...props}>
                        {children}
                      </code>
                    ) : (
                      <pre className="block bg-gray-800 text-gray-100 p-3 rounded-md text-sm overflow-x-auto my-3 font-mono shadow-inner" {...props}>
                        <code>{children}</code>
                      </pre>
                    )
                  }
                }}
              >
                {data.answer + (isLoading ? ' █' : '')}
              </ReactMarkdown>
            </div>
          </div>

          {/* Retrieved Context Data Flow */}
          <div className={`flex flex-col gap-2 flex-1 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
            <h4 className="text-sm font-bold text-miracle-black uppercase tracking-wide border-b pb-1">Retrieved Context</h4>
            <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
              {isLoading ? (
                <div className="text-xs text-miracle-darkGrey italic py-2 flex items-center">
                  <LoaderIcon className="w-3 h-3 mr-2 animate-spin" /> Retrieving context...
                </div>
              ) : data.context.length === 0 ? (
                <div className="text-xs text-miracle-darkGrey italic py-2">No context utilized (Native Reasoning)</div>
              ) : (
                data.context.map((ctx: any, idx: number) => (
                  <div
                    key={idx}
                    className="bg-white border border-miracle-lightGrey/40 p-3 rounded-lg text-xs text-miracle-black shadow-sm opacity-0 animate-slideUpAndFade"
                    style={{ animationDelay: `${idx * 150}ms` }}
                  >
                    <div className="flex items-center justify-between mb-2 border-b border-miracle-lightGrey/20 pb-2">
                      <span className={`font-bold uppercase tracking-wider ${accentClass}`}>
                        {ctx.source_type?.toUpperCase() || 'UNKNOWN'}
                      </span>
                      <div className="flex gap-3 text-miracle-darkGrey font-medium">
                        <span>PAGE {ctx.page_number}</span>
                        {ctx.score !== undefined && (
                          <span>SCORE {ctx.score.toFixed(3)}</span>
                        )}
                      </div>
                    </div>
                    <div className="font-mono leading-relaxed line-clamp-6 opacity-90">
                      {ctx.text}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  </div>
);

export const ComparisonDashboard = ({ docId, question, onStreamingComplete }: { docId: string, question: string | null, onStreamingComplete: () => void }) => {
  const [ragData, setRagData] = useState<AskResponseType | undefined>(undefined);
  const [piData, setPiData] = useState<AskResponseType | undefined>(undefined);
  const [isRagLoading, setIsRagLoading] = useState(false);
  const [isPiLoading, setIsPiLoading] = useState(false);
  
  const activeStreams = useRef(0);

  useEffect(() => {
    if (!question || !docId) return;

    setRagData(undefined);
    setPiData(undefined);
    setIsRagLoading(true);
    setIsPiLoading(true);
    activeStreams.current = 2;
    
    let ragInterval: NodeJS.Timeout;
    let piInterval: NodeJS.Timeout;
    let isCancelled = false;

    const checkComplete = () => {
      if (isCancelled) return;
      activeStreams.current -= 1;
      if (activeStreams.current <= 0) {
        onStreamingComplete();
      }
    };

    const simulateStreaming = (
      fullText: string, 
      context: ContextType[], 
      latency_ms: number, 
      setData: React.Dispatch<React.SetStateAction<AskResponseType | undefined>>,
      setLoading: React.Dispatch<React.SetStateAction<boolean>>,
      setIntervalRef: (id: NodeJS.Timeout) => void
    ) => {
      if (isCancelled) return;
      setData({ answer: "", context, latency_ms });
      
      const words = fullText.split(' ');
      let currentIndex = 0;
      
      const interval = setInterval(() => {
        if (isCancelled) {
          clearInterval(interval);
          return;
        }
        if (currentIndex < words.length) {
          const chunk = words.slice(currentIndex, currentIndex + 3).join(' ') + (currentIndex + 3 < words.length ? ' ' : '');
          setData(prev => prev ? { ...prev, answer: prev.answer + chunk } : undefined);
          currentIndex += 3;
        } else {
          clearInterval(interval);
          setLoading(false);
          checkComplete();
        }
      }, 40);
      setIntervalRef(interval);
    };

    askRag(docId, question)
      .then(res => simulateStreaming(res.answer, res.context, res.latency_ms, setRagData, setIsRagLoading, (id) => ragInterval = id))
      .catch(err => {
        if (isCancelled) return;
        setRagData({ answer: `**Error:** ${err.message}`, context: [], latency_ms: 0 });
        setIsRagLoading(false);
        checkComplete();
      });

    askPageIndexNative(docId, question)
      .then(res => simulateStreaming(res.answer, res.context, res.latency_ms, setPiData, setIsPiLoading, (id) => piInterval = id))
      .catch(err => {
        if (isCancelled) return;
        setPiData({ answer: `**Error:** ${err.message}`, context: [], latency_ms: 0 });
        setIsPiLoading(false);
        checkComplete();
      });

    return () => {
      isCancelled = true;
      if (ragInterval) clearInterval(ragInterval);
      if (piInterval) clearInterval(piInterval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docId, question]);

  return (
    <div className="flex flex-col md:flex-row gap-6 h-full">
      <Panel
        title="Traditional RAG"
        data={ragData}
        isLoading={isRagLoading}
        accentColor="#2368a0"
        accentClass="text-miracle-mediumBlue"
        bgAccentClass="bg-miracle-mediumBlue/5"
      />
      <Panel
        title="PageIndex Native"
        data={piData}
        isLoading={isPiLoading}
        accentColor="#00aae7"
        accentClass="text-miracle-lightBlue"
        bgAccentClass="bg-miracle-lightBlue/5"
      />
    </div>
  );
};
