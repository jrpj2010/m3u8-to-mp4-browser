import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface TerminalProps {
  logs: LogEntry[];
  isOpen: boolean;
}

export const Terminal: React.FC<TerminalProps> = ({ logs, isOpen }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="w-full max-w-4xl mx-auto mt-6 bg-slate-900 rounded-lg border border-slate-700 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="bg-slate-800 px-4 py-2 flex items-center justify-between border-b border-slate-700">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <div className="text-xs font-mono text-slate-400">ffmpeg-worker.js</div>
      </div>
      <div className="p-4 h-64 overflow-y-auto font-mono text-xs md:text-sm space-y-1 bg-black/90 text-green-400">
        {logs.length === 0 && (
          <span className="text-slate-500 italic">Waiting for process to start...</span>
        )}
        {logs.map((log) => (
          <div key={log.id} className="break-words">
            <span className="opacity-50 mr-2">
              [{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}]
            </span>
            <span className={
              log.type === 'error' ? 'text-red-400' : 
              log.type === 'success' ? 'text-blue-400 font-bold' : 
              'text-slate-300'
            }>
              {log.message}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};