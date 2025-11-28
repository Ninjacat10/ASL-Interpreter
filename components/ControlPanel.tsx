import React from 'react';

interface ControlPanelProps {
  autoCapture: boolean;
  setAutoCapture: (val: boolean) => void;
  onClear: () => void;
  onBackspace: () => void;
  onSpeak: () => void;
  isSpeaking: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  autoCapture, 
  setAutoCapture, 
  onClear, 
  onBackspace,
  onSpeak,
  isSpeaking
}) => {
  return (
    <div className="bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700 w-full max-w-md mx-auto mt-4">
      <div className="flex items-center justify-between mb-4">
        <label className="flex items-center cursor-pointer">
          <div className="relative">
            <input 
              type="checkbox" 
              className="sr-only" 
              checked={autoCapture} 
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAutoCapture(e.target.checked)} 
            />
            <div className={`block w-14 h-8 rounded-full transition-colors ${autoCapture ? 'bg-cyan-600' : 'bg-slate-600'}`}></div>
            <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${autoCapture ? 'transform translate-x-6' : ''}`}></div>
          </div>
          <div className="ml-3 text-slate-200 font-medium">Auto Interpret</div>
        </label>
        
        <span className="text-xs text-slate-400 bg-slate-900 px-2 py-1 rounded">
          {autoCapture ? 'Live Mode' : 'Manual Mode'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <button 
          onClick={onBackspace}
          className="flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 py-3 px-4 rounded-lg font-semibold transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"></path><line x1="18" y1="9" x2="12" y2="15"></line><line x1="12" y1="9" x2="18" y2="15"></line></svg>
          Back
        </button>
        <button 
          onClick={onClear}
          className="flex items-center justify-center gap-2 bg-red-900/30 hover:bg-red-900/50 text-red-200 py-3 px-4 rounded-lg font-semibold transition-colors border border-red-900/50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          Clear
        </button>
        <button 
          onClick={onSpeak}
          disabled={isSpeaking}
          className="flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSpeaking ? (
             <div className="animate-pulse flex space-x-1">
               <div className="w-1 h-1 bg-white rounded-full"></div>
               <div className="w-1 h-1 bg-white rounded-full"></div>
               <div className="w-1 h-1 bg-white rounded-full"></div>
             </div>
          ) : (
             <>
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
               Speak
             </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ControlPanel;