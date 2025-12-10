import React, { useEffect, useRef } from 'react';
import { Terminal, Trash2 } from 'lucide-react';
import { LogEntry } from '../types';

interface ConsoleProps {
  logs: LogEntry[];
  onClear?: () => void;
}

export const Console: React.FC<ConsoleProps> = ({ logs, onClear }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  return (
    <div className="bg-tech-900 rounded-xl border border-slate-700 flex flex-col h-full min-h-0 overflow-hidden shadow-lg">
      <div className="bg-slate-800 px-3 py-2 border-b border-slate-700 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-300 uppercase tracking-wide">System Log</span>
        </div>
        {onClear && (
          <button onClick={onClear} className="text-slate-500 hover:text-red-400 transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      
      {/* 
        CRITICAL FIX: 
        flex-1 min-h-0 allows this container to shrink within a flex parent.
        overflow-y-auto enables the scrollbar.
      */}
      <div className="flex-1 min-h-0 overflow-y-auto p-2 font-mono text-xs space-y-1 scroll-smooth">
        {logs.length === 0 && <div className="text-slate-600 italic">No activity recorded...</div>}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2">
             <span className="text-slate-500 shrink-0 select-none">
               [{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}]
             </span>
             <span className={`
               break-all
               ${log.type === 'ERROR' ? 'text-red-400' : ''}
               ${log.type === 'WARNING' ? 'text-amber-400' : ''}
               ${log.type === 'SUCCESS' ? 'text-green-400' : ''}
               ${log.type === 'INFO' ? 'text-slate-300' : ''}
             `}>
               {log.type !== 'INFO' && <span className="font-bold mr-1">{log.type}:</span>}
               {log.message}
             </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};