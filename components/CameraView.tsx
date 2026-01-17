
import React, { useRef, useState, useEffect, useCallback } from 'react';

interface CameraViewProps {
  onCapture: (base64: string) => void;
  isProcessing: boolean;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, isProcessing }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [trackingBox, setTrackingBox] = useState({ x: 40, y: 40, size: 20 });

  // Simulate real-time tracking box movement
  useEffect(() => {
    if (isProcessing) return;
    const interval = setInterval(() => {
      setTrackingBox({
        x: 30 + Math.random() * 40,
        y: 30 + Math.random() * 40,
        size: 15 + Math.random() * 10
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [isProcessing]);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("Unable to access camera. Please ensure permissions are granted.");
      console.error(err);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
        onCapture(base64);
      }
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-slate-900 aspect-video shadow-2xl group border-4 border-slate-200">
      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
          <i className="fas fa-camera-slash text-4xl mb-4 text-slate-500"></i>
          <p className="text-lg font-medium">{error}</p>
          <button 
            onClick={startCamera}
            className="mt-4 px-6 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-full transition-colors"
          >
            Retry Connection
          </button>
        </div>
      ) : (
        <>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover"
          />
          
          {/* Simulated Real-time Detection Box */}
          {!isProcessing && (
            <div 
              className="absolute border-2 border-emerald-400 rounded-lg pointer-events-none transition-all duration-1000 ease-in-out"
              style={{
                top: `${trackingBox.y}%`,
                left: `${trackingBox.x}%`,
                width: `${trackingBox.size}%`,
                height: `${trackingBox.size}%`,
                boxShadow: '0 0 15px rgba(52,211,153,0.3)'
              }}
            >
              <div className="absolute -top-6 left-0 bg-emerald-500 text-white text-[8px] px-1.5 py-0.5 rounded font-black uppercase tracking-tighter flex items-center gap-1">
                <i className="fas fa-search"></i>
                DETECTED_LEAF_01 (94.2%)
              </div>
            </div>
          )}

          {/* Scanning Animation */}
          {isProcessing && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-[2px] bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.8)] animate-[scan_2s_linear_infinite]"></div>
               <div className="absolute inset-0 bg-emerald-400/10 backdrop-blur-[1px]"></div>
            </div>
          )}

          <style>{`
            @keyframes scan {
              0% { top: 0%; }
              100% { top: 100%; }
            }
          `}</style>
          
          <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[10px] font-mono flex items-center gap-2 border border-white/10">
            <span className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500 animate-pulse'}`}></span>
            {isProcessing ? 'INFERENCE ACTIVE' : 'AUTO-DETECTION IDLE'}
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4">
            <button
              onClick={handleCapture}
              disabled={isProcessing}
              className={`w-16 h-16 rounded-full border-4 border-white/30 flex items-center justify-center bg-white shadow-xl transform active:scale-95 transition-all ${isProcessing ? 'opacity-50 cursor-not-allowed grayscale' : 'hover:scale-105 active:bg-slate-100'}`}
            >
              <div className="w-12 h-12 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xl">
                {isProcessing ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-camera"></i>}
              </div>
            </button>
          </div>
          
          <canvas ref={canvasRef} className="hidden" />
        </>
      )}
    </div>
  );
};

export default CameraView;
