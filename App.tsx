import React, { useState, useCallback, useRef } from 'react';
import CameraFeed from './components/CameraFeed';
import ControlPanel from './components/ControlPanel';
import OutputDisplay from './components/OutputDisplay';
import { identifyASLSign, refineSentence } from './services/geminiService';
import { HistoryItem } from './types';

const App: React.FC = () => {
  const [currentText, setCurrentText] = useState<string>("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [autoCapture, setAutoCapture] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [lastConfidence, setLastConfidence] = useState<number>(0);

  // Use a ref to prevent overlapping calls in auto-capture mode
  const processingRef = useRef(false);

  const handleCapture = useCallback(async (imageData: string) => {
    if (processingRef.current) return;
    
    processingRef.current = true;
    setIsProcessing(true);

    try {
      const result = await identifyASLSign(imageData);
      
      setLastConfidence(result.confidence);

      if (result.confidence > 0.6 && result.letter !== "UNKNOWN") {
        const letter = result.letter;

        // Visual feedback
        setHistory(prev => [...prev, { id: Date.now().toString(), letter, timestamp: Date.now() }]);

        if (letter === "SPACE") {
          setCurrentText(prev => prev + " ");
        } else {
          setCurrentText(prev => prev + letter);
        }

        // Immediate short auditory feedback (Letter only)
        // Using native browser speech for low latency on individual characters
        const utterance = new SpeechSynthesisUtterance(letter === "SPACE" ? "Space" : letter);
        utterance.rate = 1.5;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.error("Processing error", e);
    } finally {
      setIsProcessing(false);
      processingRef.current = false;
    }
  }, []);

  const handleClear = () => {
    setCurrentText("");
    setHistory([]);
    setLastConfidence(0);
  };

  const handleBackspace = () => {
    setCurrentText(prev => prev.slice(0, -1));
    setHistory(prev => prev.slice(0, -1));
  };

  const handleSpeak = async () => {
    if (!currentText) return;
    
    setIsSpeaking(true);
    
    // 1. Refine the sentence using Gemini (Fix grammar from raw ASL input)
    const refined = await refineSentence(currentText);
    
    // 2. Speak it using native browser API (Fast, reliable, free)
    // We use browser TTS here to ensure it works even if Gemini TTS quota is hit,
    // and because the prompt implies the 'Output' is the final stage.
    const utterance = new SpeechSynthesisUtterance(refined);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    
    // Update display with refined text for clarity
    setCurrentText(refined);
  };

  return (
    <div className="min-h-screen bg-slate-900 p-4 md:p-8 flex flex-col">
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          <span className="text-cyan-400">ASL</span> Interpreter
        </h1>
        <p className="text-slate-400 text-sm mt-2"></p>
      </header>

      <main className="flex-1 flex flex-col items-center max-w-2xl mx-auto w-full">
        {/* Stage 1: The Eyes */}
        <CameraFeed 
          onCapture={handleCapture} 
          isProcessing={isProcessing} 
          autoCapture={autoCapture}
        />

        {/* Stage 2 & 3: The Brain and Voice */}
        <ControlPanel 
          autoCapture={autoCapture} 
          setAutoCapture={setAutoCapture}
          onClear={handleClear}
          onBackspace={handleBackspace}
          onSpeak={handleSpeak}
          isSpeaking={isSpeaking}
        />

        <OutputDisplay 
          currentText={currentText} 
          history={history}
          lastConfidence={lastConfidence}
        />
      </main>

      <footer className="mt-8 text-center text-slate-600 text-xs">
        <p>Ensure your hand is within the guide overlay. Good lighting is recommended.</p>
      </footer>
    </div>
  );
};

export default App;