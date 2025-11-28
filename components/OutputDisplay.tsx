import React from 'react';
import { HistoryItem } from '../types';

interface OutputDisplayProps {
  currentText: string;
  history: HistoryItem[];
  lastConfidence: number;
}

const OutputDisplay: React.FC<OutputDisplayProps> = ({ currentText, history, lastConfidence }) => {
  return (
    <div className="w-full max-w-md mx-auto mt-6">
      <div className="bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700 min-h-[140px] flex flex-col justify-between relative overflow-hidden">
        {/* Confidence Meter Background */}
        <div 
          className="absolute bottom-0 left-0 h-1 bg-cyan-500 transition-all duration-500 ease-out" 
          style={{ width: `${lastConfidence * 100}%` }}
        ></div>

        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Interpreted Message</h3>
          <p className="text-2xl font-mono text-white leading-relaxed break-words">
            {currentText || <span className="text-slate-600 italic">Waiting for sign...</span>}
            <span className="animate-pulse inline-block w-2 h-6 bg-cyan-500 ml-1 align-middle"></span>
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
           <span></span>
           <span>Confidence: {Math.round(lastConfidence * 100)}%</span>
        </div>
      </div>

      {/* History Ribbon */}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {history.slice().reverse().map((item) => (
          <div 
            key={item.id} 
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-slate-700 rounded-lg text-slate-300 font-bold border border-slate-600 text-sm"
          >
            {item.letter}
          </div>
        ))}
      </div>
    </div>
  );
};

export default OutputDisplay;