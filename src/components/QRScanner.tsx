import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, RefreshCw, Copy, ExternalLink, Sparkles, Upload, FileImage, Clipboard, Check } from 'lucide-react';

interface QRScannerProps {
  onScanResult: (text: string) => void;
}

export default function QRScanner({ onScanResult }: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Load available cameras
  useEffect(() => {
    navigator.mediaDevices
      ?.enumerateDevices()
      .then((allDevices) => {
        const videoDevices = allDevices.filter((device) => device.kind === 'videoinput');
        setDevices(videoDevices);
        if (videoDevices.length > 0) {
          // Default to back camera if found, otherwise first camera
          const backCam = videoDevices.find((d) => d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('environment'));
          setSelectedDevice(backCam?.deviceId || videoDevices[0].deviceId);
        }
      })
      .catch((err) => {
        console.error('Error listing cameras:', err);
      });

    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async (deviceId?: string) => {
    setError(null);
    setScanResult(null);
    stopCamera();

    const activeId = deviceId || selectedDevice;
    const constraints: MediaStreamConstraints = {
      video: activeId
        ? { deviceId: { exact: activeId } }
        : { facingMode: 'environment' },
    };

    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true'); // Required for iOS
        videoRef.current.play();
        setScanning(true);
        animationFrameRef.current = requestAnimationFrame(tick);
      }
    } catch (err: any) {
      console.error('Camera capture error:', err);
      setError(
        'Could not access the camera. Please grant camera permissions in your browser or select another device.'
      );
    }
  };

  const stopCamera = () => {
    setScanning(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // Main scan loop
  const tick = () => {
    if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) {
      animationFrameRef.current = requestAnimationFrame(tick);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (canvas && video.videoWidth > 0 && video.videoHeight > 0) {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        // Set canvas resolution to match video frame
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });

        if (code && code.data) {
          // Success scan
          setScanResult(code.data);
          // Play a visual nudge
          stopCamera();
          // Trigger callbacks
          return;
        }
      }
    }

    animationFrameRef.current = requestAnimationFrame(tick);
  };

  // Image Upload Decoders (Fallback/Bonus option)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    decodeImageFile(file);
  };

  const decodeImageFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code) {
            setScanResult(code.data);
            setError(null);
          } else {
            setError('No readable QR code found in this image file. Try a clearer file.');
            setScanResult(null);
          }
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleDeviceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const deviceId = e.target.value;
    setSelectedDevice(deviceId);
    if (scanning) {
      startCamera(deviceId);
    }
  };

  const copyToClipboard = () => {
    if (!scanResult) return;
    navigator.clipboard.writeText(scanResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Drag & drop file scanning
  const [dragActive, setDragActive] = useState(false);
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      decodeImageFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div id="qr-scanner-widget" className="max-w-xl mx-auto bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Local Scan Camera</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Scan offline instantly via browser camera</p>
        </div>
        <div className="flex gap-2">
          {devices.length > 1 && (
            <select
              id="camera-select"
              value={selectedDevice}
              onChange={handleDeviceChange}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-lg text-xs text-slate-600 dark:text-slate-300 outline-none"
            >
              {devices.map((device, idx) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label || `Camera ${idx + 1}`}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-xl text-xs font-medium">
          {error}
        </div>
      )}

      {/* Main scanner container */}
      {!scanResult ? (
        <div className="relative">
          <div
            id="drop-zone-scanner"
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`relative rounded-2xl overflow-hidden aspect-video max-w-full bg-slate-950 flex flex-col items-center justify-center border-2 border-dashed transition-all ${
              dragActive ? 'border-blue-500 bg-blue-500/5' : 'border-slate-800'
            }`}
          >
            <video
              ref={videoRef}
              id="scanner-video"
              className={`w-full h-full object-cover ${scanning ? 'block' : 'hidden'}`}
            />
            
            {/* Custom Scanning Laser & Target Overlay */}
            {scanning && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-56 h-56 border-2 border-blue-500 rounded-2xl relative shadow-[0_0_15px_rgba(37,99,235,0.2)]">
                  {/* Four Corner Accents */}
                  <span className="absolute -top-1.5 -left-1.5 w-5 h-5 border-t-4 border-l-4 border-blue-500 rounded-tl-md"></span>
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 border-t-4 border-r-4 border-blue-500 rounded-tr-md"></span>
                  <span className="absolute -bottom-1.5 -left-1.5 w-5 h-5 border-b-4 border-l-4 border-blue-500 rounded-bl-md"></span>
                  <span className="absolute -bottom-1.5 -right-1.5 w-5 h-5 border-b-4 border-r-4 border-blue-500 rounded-br-md"></span>
                  {/* Laser line anim */}
                  <span className="absolute left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-blue-500 to-transparent top-0 animate-[bounce_2.5s_infinite] shadow-lg shadow-blue-500"></span>
                </div>
              </div>
            )}

            {!scanning && (
              <div className="p-8 text-center text-slate-400 space-y-4">
                <div className="w-14 h-14 bg-slate-900 rounded-full flex items-center justify-center mx-auto text-blue-500">
                  <Camera size={24} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-300">Start live camera scanner</p>
                  <p className="text-xs text-slate-500 mt-1">Or drag & drop QR image files directly here</p>
                </div>
                <div className="flex gap-3 justify-center pt-2">
                  <button
                    id="start-scanner-btn"
                    onClick={() => startCamera()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm cursor-pointer transition-all active:scale-95"
                  >
                    Start Camera
                  </button>
                  <label className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg cursor-pointer transition-all active:scale-95">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    Upload Image
                  </label>
                </div>
              </div>
            )}
          </div>
          <canvas ref={canvasRef} id="scanner-hidden-canvas" className="hidden" />
        </div>
      ) : (
        /* Results Card */
        <div id="scanner-result-card" className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 space-y-5 animate-scale-up">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-100 dark:bg-green-950/40 text-green-600 dark:text-green-400 text-xs font-bold rounded-full">
              <Sparkles size={12} />
              QR Code Decoded
            </span>
            <button
              id="rescan-btn"
              onClick={() => {
                setScanResult(null);
                startCamera();
              }}
              className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
            >
              <RefreshCw size={13} />
              Scan Another
            </button>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-xl">
            <p className="text-sm font-mono text-slate-700 dark:text-slate-300 break-all select-all leading-relaxed">
              {scanResult}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              id="copy-scanned-result"
              onClick={copyToClipboard}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-lg cursor-pointer transition-all"
            >
              {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
              Copy Content
            </button>

            {scanResult.startsWith('http') && (
              <a
                href={scanResult}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-all"
              >
                <ExternalLink size={14} />
                Open Website URL
              </a>
            )}

            <button
              id="edit-scanned-qr-btn"
              onClick={() => onScanResult(scanResult)}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white text-xs font-bold rounded-lg cursor-pointer transition-all ml-auto"
            >
              Customize Design
            </button>
          </div>
        </div>
      )}

      {scanning && (
        <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400 px-1">
          <p>Camera is active. Frame scanner is running locally.</p>
          <button
            id="stop-scanner-action-btn"
            onClick={stopCamera}
            className="text-red-500 hover:underline font-semibold cursor-pointer"
          >
            Cancel Scan
          </button>
        </div>
      )}
    </div>
  );
}
