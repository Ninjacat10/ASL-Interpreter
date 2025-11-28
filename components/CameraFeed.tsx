import React, { useRef, useEffect, useState, useCallback } from 'react';

interface CameraFeedProps {
  onCapture: (imageData: string) => void;
  isProcessing: boolean;
  autoCapture: boolean;
}

const CameraFeed: React.FC<CameraFeedProps> = ({ onCapture, isProcessing, autoCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false // Explicitly disable audio to avoid unnecessary permission requests
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setStreamActive(true);
        setError(null);
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      setError("Camera access denied. Please enable permissions.");
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      // Cleanup stream
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || isProcessing) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (context) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      onCapture(imageData);
    }
  }, [onCapture, isProcessing]);

  // Auto capture interval (browser setInterval returns a number, use ReturnType to be safe)
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (autoCapture && streamActive) {
      interval = setInterval(() => {
        captureFrame();
      }, 2000); // Capture every 2 seconds
    }
    return () => {
      if (interval !== undefined) clearInterval(interval as unknown as number);
    };
  }, [autoCapture, streamActive, captureFrame]);

  return (
    <div className="relative w-full max-w-md mx-auto aspect-[4/3] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
      {error ? (
        <div className="flex items-center justify-center h-full text-red-400 p-4 text-center">
          {error}
        </div>
      ) : (
        <>
          <video 
            ref={videoRef}
            autoPlay 
            playsInline 
            muted
            className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
          />
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Hand Overlay Guide (simulating the 21 points region of interest) */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-30">
             <svg viewBox="0 0 200 200" className="w-64 h-64 text-cyan-400">
                <path fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" d="M100,20 C 60,20 30,60 30,100 C 30,160 60,190 100,190 C 140,190 170,160 170,100 C 170,60 140,20 100,20 Z" />
                <circle cx="100" cy="100" r="5" fill="currentColor" />
                <line x1="100" y1="20" x2="100" y2="40" stroke="currentColor" strokeWidth="2" />
                <line x1="100" y1="170" x2="100" y2="190" stroke="currentColor" strokeWidth="2" />
                <line x1="30" y1="100" x2="50" y2="100" stroke="currentColor" strokeWidth="2" />
                <line x1="150" y1="100" x2="170" y2="100" stroke="currentColor" strokeWidth="2" />
             </svg>
          </div>

          {/* Processing Indicator Overlay */}
          {isProcessing && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
            </div>
          )}
          
          {!autoCapture && !isProcessing && (
             <button 
               onClick={captureFrame}
               className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-4 border-2 border-white/50 transition-all active:scale-95 pointer-events-auto"
               aria-label="Capture Sign"
             >
                <div className="w-12 h-12 bg-cyan-500 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.6)]"></div>
             </button>
          )}
        </>
      )}
    </div>
  );
};

export default CameraFeed;