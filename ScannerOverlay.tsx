
import React, { useState, useEffect, useRef } from 'react';
import { Icons, THEME_COLOR } from '../constants';

interface ScannerOverlayProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

type ScanMode = 'camera' | 'voice';

// Type definition for the native BarcodeDetector API
interface BarcodeDetector {
  detect(source: ImageBitmapSource): Promise<DetectedBarcode[]>;
}

interface DetectedBarcode {
  rawValue: string;
  format: string;
}

declare global {
  interface Window {
    BarcodeDetector: {
      new (options?: { formats: string[] }): BarcodeDetector;
      getSupportedFormats(): Promise<string[]>;
    };
  }
}

export const ScannerOverlay: React.FC<ScannerOverlayProps> = ({ onScan, onClose }) => {
  const [mode, setMode] = useState<ScanMode>('camera');
  const [isListening, setIsListening] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isApiSupported, setIsApiSupported] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanFrameRef = useRef<number | null>(null);

  // Check for BarcodeDetector API support on mount
  useEffect(() => {
    if ('BarcodeDetector' in window) {
      setIsApiSupported(true);
    }
  }, []);

  // Initialize Camera and Scanning Loop
  useEffect(() => {
    if (mode === 'camera') {
      const startCamera = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { 
              facingMode: 'environment',
              width: { ideal: 1280 },
              height: { ideal: 720 },
              // Attempt to enable torch/focus if supported by the browser
              // @ts-ignore
              advanced: [{ focusMode: 'continuous' }]
            }
          });
          
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            
            // Start the detection loop once video starts playing
            videoRef.current.onloadedmetadata = () => {
              if (isApiSupported) {
                startScanning();
              } else {
                // Fallback simulation for unsupported browsers
                startSimulation();
              }
            };
          }
        } catch (err) {
          console.error("Camera access denied:", err);
          setCameraError("ກະລຸນາອະນຸຍາດການນຳໃຊ້ກ້ອງຖ່າຍຮູບໃນການຕັ້ງຄ່າ");
        }
      };
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
      if (scanFrameRef.current) cancelAnimationFrame(scanFrameRef.current);
    };
  }, [mode, isApiSupported]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (scanFrameRef.current) cancelAnimationFrame(scanFrameRef.current);
  };

  const startScanning = async () => {
    if (!window.BarcodeDetector || !videoRef.current) return;

    const formats = ['ean_13', 'ean_8', 'qr_code', 'code_128', 'upc_a', 'upc_e'];
    const barcodeDetector = new window.BarcodeDetector({ formats });

    const detect = async () => {
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
        try {
          const barcodes = await barcodeDetector.detect(videoRef.current);
          if (barcodes.length > 0) {
            const code = barcodes[0].rawValue;
            // Success Haptic Feedback
            if ('vibrate' in navigator) navigator.vibrate(100);
            onScan(code);
            return; // Stop detection loop on success
          }
        } catch (e) {
          console.error("Barcode detection error:", e);
        }
      }
      scanFrameRef.current = requestAnimationFrame(detect);
    };

    scanFrameRef.current = requestAnimationFrame(detect);
  };

  const startSimulation = () => {
    // Only simulate if no real detection is happening
    const timer = setTimeout(() => {
      if (mode === 'camera' && !isApiSupported) {
        console.log("Simulating scan due to lack of native API support...");
      }
    }, 4000);
    return () => clearTimeout(timer);
  };

  const triggerMockScan = () => {
    const saved = localStorage.getItem('lao_store_products');
    let finalBarcode = '';
    if (saved) {
      const products = JSON.parse(saved);
      if (products.length > 0) {
        const randomProduct = products[Math.floor(Math.random() * products.length)];
        finalBarcode = randomProduct.barcode;
      }
    }
    if (!finalBarcode) finalBarcode = "8850001234567";
    onScan(finalBarcode);
  };

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'lo-LA' || 'th-TH';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setVoiceText(transcript);
        if (event.results[0].isFinal) {
          const digits = transcript.replace(/\D/g, '');
          if (digits.length >= 4) {
            onScan(digits);
          } else {
            onScan(transcript);
          }
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [onScan]);

  const toggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setVoiceText('');
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 sm:p-6 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-md bg-white rounded-[2.5rem] sm:rounded-[3.5rem] overflow-hidden shadow-2xl border border-white/20 animate-scale-up flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 sm:p-8 flex justify-between items-center border-b border-gray-50 flex-shrink-0">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tighter uppercase">
              {mode === 'camera' ? 'ສະແກນບາໂຄດ' : 'ຄົ້ນຫາດ້ວຍສຽງ'}
            </h3>
            <p className="text-[9px] sm:text-[10px] font-black text-teal-600 uppercase tracking-widest mt-1">
              {isApiSupported ? 'ລະບົບກວດສອບສົດ' : 'ລະບົບຈຳລອງ'}
            </p>
          </div>
          <button onClick={onClose} className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl sm:rounded-2xl bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all active:scale-90">
            <Icons.Close className="text-xl" />
          </button>
        </div>
        
        {/* Main View Area */}
        <div className="flex-1 bg-slate-900 relative flex items-center justify-center overflow-hidden">
          {mode === 'camera' ? (
            <div className="w-full h-full relative">
              {cameraError ? (
                <div className="flex flex-col items-center justify-center w-full h-full p-10 text-center text-white/50">
                   <Icons.Info className="text-5xl mb-4 text-orange-400" />
                   <p className="font-bold text-sm leading-relaxed">{cameraError}</p>
                </div>
              ) : (
                <>
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className="w-full h-full object-cover"
                  />
                  {/* Scan HUD Elements */}
                  <div className="absolute inset-8 sm:inset-16 border-4 border-teal-500/50 rounded-[2rem] pointer-events-none">
                     <div className="absolute inset-0 border-2 border-white/20 rounded-[1.8rem]"></div>
                  </div>
                  
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-0.5 bg-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.8)] animate-pulse pointer-events-none"></div>
                  
                  <div className="absolute inset-0 flex flex-col items-center justify-end p-12 pointer-events-none">
                    <p className="text-[10px] font-black tracking-[0.3em] uppercase text-white bg-black/40 px-4 py-2 rounded-full backdrop-blur-md">
                      ວາງບາໂຄດໃຫ້ກົງກັບເສັ້ນແດງ
                    </p>
                  </div>

                  {/* Corner Accents */}
                  <div className="absolute top-8 left-8 w-12 h-12 border-t-8 border-l-8 border-teal-500 rounded-tl-2xl"></div>
                  <div className="absolute top-8 right-8 w-12 h-12 border-t-8 border-r-8 border-teal-500 rounded-tr-2xl"></div>
                  <div className="absolute bottom-8 left-8 w-12 h-12 border-b-8 border-l-8 border-teal-500 rounded-bl-2xl"></div>
                  <div className="absolute bottom-8 right-8 w-12 h-12 border-b-8 border-r-8 border-teal-500 rounded-br-2xl"></div>
                </>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center w-full h-full p-8 sm:p-10 text-center animate-fade-in">
              <div className={`w-32 h-32 sm:w-40 sm:h-40 rounded-full flex items-center justify-center mb-6 sm:mb-8 transition-all duration-700 ${isListening ? 'bg-teal-500 scale-105 shadow-[0_0_60px_rgba(20,184,166,0.4)] ring-8 ring-teal-500/20' : 'bg-slate-800'}`}>
                <div className={`text-4xl sm:text-6xl text-white ${isListening ? 'animate-bounce' : ''}`}>
                  <Icons.Microphone />
                </div>
              </div>
              <h4 className="text-white text-lg sm:text-xl font-black tracking-tight mb-2 uppercase">
                {isListening ? 'ກຳລັງຟັງ...' : 'ພ້ອມຮັບຄຳສັ່ງສຽງ'}
              </h4>
              <div className="h-10 px-4">
                <p className="text-teal-400 font-black text-sm animate-pulse line-clamp-2">
                  {voiceText || 'ບອກຊື່ ຫຼື ລະຫັດສິນຄ້າ'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="p-8 sm:p-10 flex-shrink-0">
          <div className="flex bg-gray-50 p-1.5 rounded-2xl sm:rounded-[1.8rem] mb-6 sm:mb-8 shadow-inner border border-gray-100">
            <button 
              onClick={() => setMode('camera')}
              className={`flex-1 py-3 sm:py-4 rounded-xl sm:rounded-[1.2rem] font-black text-[10px] sm:text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 sm:gap-3 ${mode === 'camera' ? 'bg-white shadow-lg text-teal-700' : 'text-gray-300'}`}
            >
              <Icons.Camera /> ກ້ອງຖ່າຍ
            </button>
            <button 
              onClick={() => setMode('voice')}
              className={`flex-1 py-3 sm:py-4 rounded-xl sm:rounded-[1.2rem] font-black text-[10px] sm:text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 sm:gap-3 ${mode === 'voice' ? 'bg-white shadow-lg text-teal-700' : 'text-gray-300'}`}
            >
              <Icons.Microphone /> ສຽງເວົ້າ
            </button>
          </div>

          {mode === 'voice' ? (
            <button 
              onClick={toggleVoice}
              className={`w-full py-5 sm:py-6 rounded-2xl sm:rounded-[2rem] font-black text-lg sm:text-xl flex items-center justify-center gap-4 transition-all active:scale-95 ${isListening ? 'bg-red-500 text-white shadow-xl shadow-red-500/20' : 'bg-teal-600 text-white shadow-xl shadow-teal-600/20'}`}
            >
              {isListening ? "ຢຸດການຟັງ" : <><Icons.Microphone /> ກົດເພື່ອເວົ້າ</>}
            </button>
          ) : (
            <div className="flex flex-col gap-4">
               {!isApiSupported && (
                 <button 
                   onClick={triggerMockScan}
                   className="w-full py-4 bg-orange-50 text-orange-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-100 transition-all border border-orange-200"
                 >
                   ທົດສອບສະແກນ (Mock Scan)
                 </button>
               )}
               <div className="text-center">
                  <div className="inline-flex items-center gap-2 text-gray-400 text-[10px] font-black uppercase tracking-[0.3em]">
                    <span className={`w-1.5 h-1.5 rounded-full animate-ping ${isApiSupported ? 'bg-teal-500' : 'bg-orange-400'}`}></span>
                    {isApiSupported ? 'ລະບົບພ້ອມສະແກນອັດຕະໂນມັດ' : 'ບໍ່ຮອງຮັບການສະແກນໃນບຣາວເຊີນີ້'}
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
        .animate-scale-up {
          animation: scale-up 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scale-up { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
};
