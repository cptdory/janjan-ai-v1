
import React, { useRef, useState, useEffect, useCallback } from 'react';

interface CameraViewProps {
  onCapture: (base64: string) => void;
  isProcessing: boolean;
  previewImage?: string | null;
  onClearPreview?: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, isProcessing, previewImage, onClearPreview }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analysisCanvasRef = useRef<HTMLCanvasElement>(document.createElement('canvas'));
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Tracking state
  const [isPlantDetected, setIsPlantDetected] = useState(false);
  const [trackingBox, setTrackingBox] = useState({ x: 50, y: 50, size: 30 });
  const requestRef = useRef<number>(0);

  // Pixel Analysis Loop
  const analyzeFrame = useCallback(() => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && !previewImage && !isProcessing) {
      const video = videoRef.current;
      const canvas = analysisCanvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      
      if (ctx) {
        // Downsample for performance (scan a 160x90 grid)
        const scanWidth = 160;
        const scanHeight = 90;
        canvas.width = scanWidth;
        canvas.height = scanHeight;
        ctx.drawImage(video, 0, 0, scanWidth, scanHeight);
        
        const imageData = ctx.getImageData(0, 0, scanWidth, scanHeight);
        const data = imageData.data;
        
        let totalX = 0;
        let totalY = 0;
        let greenPixelCount = 0;

        // Simple Green Detection Heuristic
        for (let y = 0; y < scanHeight; y++) {
          for (let x = 0; x < scanWidth; x++) {
            const i = (y * scanWidth + x) * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            if (g > r * 1.2 && g > b * 1.1 && g > 40) {
              totalX += x;
              totalY += y;
              greenPixelCount++;
            }
          }
        }

        if (greenPixelCount > (scanWidth * scanHeight) * 0.02) {
          const avgX = (totalX / greenPixelCount / scanWidth) * 100;
          const avgY = (totalY / greenPixelCount / scanHeight) * 100;
          
          setIsPlantDetected(true);
          setTrackingBox(prev => ({
            x: prev.x + (avgX - prev.x) * 0.2,
            y: prev.y + (avgY - prev.y) * 0.2,
            size: 25 + (greenPixelCount / (scanWidth * scanHeight)) * 50
          }));
        } else {
          setIsPlantDetected(false);
        }
      }
    }
    requestRef.current = requestAnimationFrame(analyzeFrame);
  }, [previewImage, isProcessing]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(analyzeFrame);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [analyzeFrame]);

  const startCamera = useCallback(async () => {
    if (previewImage) return;
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError(null);
    } catch (err) {
      setError("Unable to access camera. Please ensure permissions are granted.");
      console.error(err);
    }
  }, [previewImage]);

  useEffect(() => {
    if (!previewImage) {
      startCamera();
    } else {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera, previewImage]);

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
    <div className="relative overflow-hidden rounded-[2rem] md:rounded-3xl bg-slate-900 aspect-video shadow-2xl group border-4 border-slate-200">
      {error && !previewImage ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
          <i className="fas fa-camera-slash text-4xl mb-4 text-slate-500"></i>
          <p className="text-sm font-medium">{error}</p>
          <button 
            onClick={startCamera}
            className="mt-4 px-6 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-full transition-colors text-xs font-black uppercase tracking-widest"
          >
            Retry Connection
          </button>
        </div>
      ) : (
        <>
          {previewImage ? (
            <div className="w-full h-full relative group/preview">
              <img src={previewImage} alt="Preview" className="w-full h-full object-cover animate-in fade-in duration-300" />
              <div className="absolute inset-0 bg-black/20"></div>
              {onClearPreview && !isProcessing && (
                <button 
                  onClick={onClearPreview}
                  className="absolute top-4 right-4 w-12 h-12 bg-black/60 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-red-500 transition-all border border-white/10 active:scale-90"
                >
                  <i className="fas fa-sync-alt"></i>
                </button>
              )}
              <div className="absolute top-4 left-4 bg-emerald-600 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[8px] md:text-[10px] font-black tracking-widest flex items-center gap-2 border border-white/10">
                <i className="fas fa-file-image"></i>
                STATIC PREVIEW MODE
              </div>
            </div>
          ) : (
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted
              className="w-full h-full object-cover"
            />
          )}
          
          {/* Dynamic Detection Box */}
          {!isProcessing && !previewImage && isPlantDetected && (
            <div 
              className="absolute border-2 border-emerald-400 rounded-lg pointer-events-none transition-all duration-75 ease-out"
              style={{
                top: `${trackingBox.y - trackingBox.size / 2}%`,
                left: `${trackingBox.x - trackingBox.size / 2}%`,
                width: `${trackingBox.size}%`,
                height: `${trackingBox.size}%`,
                boxShadow: '0 0 20px rgba(52,211,153,0.5), inset 0 0 10px rgba(52,211,153,0.2)'
              }}
            >
              <div className="absolute -top-7 left-0 bg-emerald-600 text-white text-[7px] md:text-[9px] px-2 py-1 rounded-md font-black uppercase tracking-widest flex items-center gap-2 shadow-lg whitespace-nowrap">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span>
                PLANT_LOCKED
              </div>
            </div>
          )}

          {/* Scanning Animation */}
          {isProcessing && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
               <div className="absolute top-0 left-0 w-full h-[3px] bg-emerald-400 shadow-[0_0_20px_rgba(52,211,153,1)] animate-[scan_1.5s_ease-in-out_infinite]"></div>
               <div className="absolute inset-0 bg-emerald-400/10 backdrop-blur-[1px]"></div>
            </div>
          )}

          <style>{`
            @keyframes scan {
              0% { top: 0%; opacity: 0; }
              20% { opacity: 1; }
              80% { opacity: 1; }
              100% { top: 100%; opacity: 0; }
            }
          `}</style>
          
          {!previewImage && (
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[8px] md:text-[10px] font-mono flex items-center gap-2 border border-white/10">
              <span className={`w-2 h-2 rounded-full ${isPlantDetected ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-500'} transition-colors`}></span>
              {isPlantDetected ? 'SIGNATURE IDENTIFIED' : 'SCANNING...'}
            </div>
          )}

          {!previewImage && (
            <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-10">
              <button
                onClick={handleCapture}
                disabled={isProcessing}
                className={`w-14 h-14 md:w-16 md:h-16 rounded-full border-4 border-white/30 flex items-center justify-center bg-white shadow-xl transform active:scale-90 transition-all ${isProcessing ? 'opacity-50 cursor-not-allowed grayscale' : 'hover:scale-105 active:bg-slate-100'}`}
              >
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-emerald-600 flex items-center justify-center text-white text-base md:text-xl">
                  {isProcessing ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-camera"></i>}
                </div>
              </button>
            </div>
          )}
          
          <canvas ref={canvasRef} className="hidden" />
        </>
      )}
    </div>
  );
};

export default CameraView;
