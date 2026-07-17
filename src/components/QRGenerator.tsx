import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { QRConfig, QRType } from '../types';
import { Download, Copy, Share2, Printer, Check, Eye } from 'lucide-react';

interface QRGeneratorProps {
  value: string;
  type: QRType;
  config: QRConfig;
  label?: string;
}

export default function QRGenerator({ value, type, config, label = 'QRHub Code' }: QRGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate QR Matrix and render to canvas
  useEffect(() => {
    if (!canvasRef.current || !value) return;

    try {
      setError(null);
      const qr = QRCode.create(value || 'https://qrhub.io', {
        errorCorrectionLevel: config.errorCorrectionLevel,
      });

      const { modules } = qr;
      const matrixSize = modules.size;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Calculate sizes
      const targetSize = config.size;
      canvas.width = targetSize;
      canvas.height = targetSize;

      // Clear/Background
      ctx.clearRect(0, 0, targetSize, targetSize);
      if (!config.transparentBg) {
        ctx.fillStyle = config.bgColor;
        ctx.fillRect(0, 0, targetSize, targetSize);
      }

      // Safe margins
      const marginCells = config.margin;
      const totalCells = matrixSize + marginCells * 2;
      const cellSize = targetSize / totalCells;
      const offset = marginCells * cellSize;

      ctx.fillStyle = config.fgColor;

      // Helper to check if cell is within a finder pattern (eye)
      // Finder patterns are 7x7 blocks at (0,0), (size-7, 0), and (0, size-7)
      const isFinderPattern = (r: number, c: number) => {
        if (r < 7 && c < 7) {
          return { eye: 'tl', row: r, col: c };
        }
        if (r < 7 && c >= matrixSize - 7) {
          return { eye: 'tr', row: r, col: c - (matrixSize - 7) };
        }
        if (r >= matrixSize - 7 && c < 7) {
          return { eye: 'bl', row: r - (matrixSize - 7), col: c };
        }
        return null;
      };

      // Draw custom finder patterns (eyes)
      const drawEye = (ox: number, oy: number, eyeType: 'tl' | 'tr' | 'bl') => {
        ctx.save();
        ctx.fillStyle = config.fgColor;

        const eyeSize = 7 * cellSize;
        const outerRadius =
          config.cornerStyle === 'rounded'
            ? 1.5 * cellSize
            : config.cornerStyle === 'extra-rounded'
            ? 3.5 * cellSize
            : config.cornerStyle === 'outstrike'
            ? 2.5 * cellSize
            : 0;

        const innerRadius =
          config.cornerStyle === 'rounded'
            ? 0.5 * cellSize
            : config.cornerStyle === 'extra-rounded'
            ? 1.5 * cellSize
            : config.cornerStyle === 'outstrike'
            ? 0.5 * cellSize
            : 0;

        // Draw Outer Frame
        ctx.beginPath();
        if (outerRadius > 0) {
          if (config.cornerStyle === 'outstrike') {
            // Outstrike rounds outer corner and keeps inner corners square
            // We can draw a path or set different corner radii if using standard rounded rect.
            // Let's implement an custom corner radius for the outer eye corner.
            const rTopLeft = eyeType === 'tl' ? outerRadius : 0;
            const rTopRight = eyeType === 'tr' ? outerRadius : 0;
            const rBottomLeft = eyeType === 'bl' ? outerRadius : 0;
            const rBottomRight = 0; // facing inner
            ctx.roundRect(ox, oy, eyeSize, eyeSize, [rTopLeft, rTopRight, rBottomRight, rBottomLeft]);
          } else {
            ctx.roundRect(ox, oy, eyeSize, eyeSize, outerRadius);
          }
        } else {
          ctx.rect(ox, oy, eyeSize, eyeSize);
        }
        ctx.fill();

        // Cut out the inner frame (fill with bg or transparent depending on settings)
        ctx.globalCompositeOperation = config.transparentBg ? 'destination-out' : 'source-over';
        if (!config.transparentBg) {
          ctx.fillStyle = config.bgColor;
        }
        ctx.beginPath();
        const midRadius = outerRadius > 0 ? Math.max(0, outerRadius - cellSize) : 0;
        if (midRadius > 0) {
          if (config.cornerStyle === 'outstrike') {
            const rTopLeft = eyeType === 'tl' ? midRadius : 0;
            const rTopRight = eyeType === 'tr' ? midRadius : 0;
            const rBottomLeft = eyeType === 'bl' ? midRadius : 0;
            ctx.roundRect(ox + cellSize, oy + cellSize, 5 * cellSize, 5 * cellSize, [
              rTopLeft,
              rTopRight,
              0,
              rBottomLeft,
            ]);
          } else {
            ctx.roundRect(ox + cellSize, oy + cellSize, 5 * cellSize, 5 * cellSize, midRadius);
          }
        } else {
          ctx.rect(ox + cellSize, oy + cellSize, 5 * cellSize, 5 * cellSize);
        }
        ctx.fill();

        // Draw Inner Solid Box
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = config.fgColor;
        ctx.beginPath();
        if (innerRadius > 0) {
          if (config.cornerStyle === 'outstrike') {
            const rTopLeft = eyeType === 'tl' ? innerRadius : 0;
            const rTopRight = eyeType === 'tr' ? innerRadius : 0;
            const rBottomLeft = eyeType === 'bl' ? innerRadius : 0;
            ctx.roundRect(ox + 2 * cellSize, oy + 2 * cellSize, 3 * cellSize, 3 * cellSize, [
              rTopLeft,
              rTopRight,
              0,
              rBottomLeft,
            ]);
          } else {
            ctx.roundRect(ox + 2 * cellSize, oy + 2 * cellSize, 3 * cellSize, 3 * cellSize, innerRadius);
          }
        } else {
          ctx.rect(ox + 2 * cellSize, oy + 2 * cellSize, 3 * cellSize, 3 * cellSize);
        }
        ctx.fill();

        ctx.restore();
      };

      // Draw standard modules
      for (let r = 0; r < matrixSize; r++) {
        for (let c = 0; c < matrixSize; c++) {
          if (isFinderPattern(r, c)) continue; // Eyes drawn separately

          const isDark = modules.get(r, c);
          if (isDark) {
            const cx = offset + c * cellSize;
            const cy = offset + r * cellSize;

            ctx.beginPath();
            if (config.dotStyle === 'dots') {
              // Circles
              const cxCenter = cx + cellSize / 2;
              const cyCenter = cy + cellSize / 2;
              const radius = (cellSize / 2) * 0.85;
              ctx.arc(cxCenter, cyCenter, radius, 0, 2 * Math.PI);
              ctx.fill();
            } else if (config.dotStyle === 'rounded') {
              // Rounded Squares
              ctx.roundRect(cx + cellSize * 0.05, cy + cellSize * 0.05, cellSize * 0.9, cellSize * 0.9, cellSize * 0.25);
              ctx.fill();
            } else if (config.dotStyle === 'classy') {
              // Elegant Diamond Style
              ctx.moveTo(cx + cellSize / 2, cy + cellSize * 0.05); // Top
              ctx.lineTo(cx + cellSize * 0.95, cy + cellSize / 2); // Right
              ctx.lineTo(cx + cellSize / 2, cy + cellSize * 0.95); // Bottom
              ctx.lineTo(cx + cellSize * 0.05, cy + cellSize / 2); // Left
              ctx.closePath();
              ctx.fill();
            } else {
              // Standard Squares
              ctx.rect(cx, cy, cellSize, cellSize);
              ctx.fill();
            }
          }
        }
      }

      // Draw the eyes now
      drawEye(offset, offset, 'tl'); // Top-Left
      drawEye(offset + (matrixSize - 7) * cellSize, offset, 'tr'); // Top-Right
      drawEye(offset, offset + (matrixSize - 7) * cellSize, 'bl'); // Bottom-Left

    } catch (err: any) {
      setError(err?.message || 'Error generating QR Code');
    }
  }, [value, config]);

  // Generate SVG string for vector download
  const generateSVGString = (): string => {
    try {
      const qr = QRCode.create(value || 'https://qrhub.io', {
        errorCorrectionLevel: config.errorCorrectionLevel,
      });
      const { modules } = qr;
      const matrixSize = modules.size;
      const targetSize = config.size;

      const marginCells = config.margin;
      const totalCells = matrixSize + marginCells * 2;
      const cellSize = targetSize / totalCells;
      const offset = marginCells * cellSize;

      let paths = '';

      // Background rect
      const bgRect = !config.transparentBg
        ? `<rect width="${targetSize}" height="${targetSize}" fill="${config.bgColor}" />`
        : '';

      const isFinderPattern = (r: number, c: number) => {
        if (r < 7 && c < 7) return 'tl';
        if (r < 7 && c >= matrixSize - 7) return 'tr';
        if (r >= matrixSize - 7 && c < 7) return 'bl';
        return null;
      };

      // Draw regular modules
      for (let r = 0; r < matrixSize; r++) {
        for (let c = 0; c < matrixSize; c++) {
          if (isFinderPattern(r, c)) continue;

          if (modules.get(r, c)) {
            const cx = offset + c * cellSize;
            const cy = offset + r * cellSize;

            if (config.dotStyle === 'dots') {
              const rCenter = cx + cellSize / 2;
              const cCenter = cy + cellSize / 2;
              const radius = (cellSize / 2) * 0.85;
              paths += `<circle cx="${rCenter}" cy="${cCenter}" r="${radius}" fill="${config.fgColor}" />`;
            } else if (config.dotStyle === 'rounded') {
              const radius = cellSize * 0.25;
              const width = cellSize * 0.9;
              const height = cellSize * 0.9;
              paths += `<rect x="${cx + cellSize * 0.05}" y="${cy + cellSize * 0.05}" width="${width}" height="${height}" rx="${radius}" ry="${radius}" fill="${config.fgColor}" />`;
            } else if (config.dotStyle === 'classy') {
              paths += `<path d="M ${cx + cellSize / 2} ${cy + cellSize * 0.05} L ${cx + cellSize * 0.95} ${cy + cellSize / 2} L ${cx + cellSize / 2} ${cy + cellSize * 0.95} L ${cx + cellSize * 0.05} ${cy + cellSize / 2} Z" fill="${config.fgColor}" />`;
            } else {
              paths += `<rect x="${cx}" y="${cy}" width="${cellSize}" height="${cellSize}" fill="${config.fgColor}" />`;
            }
          }
        }
      }

      // Draw SVG Eyes
      const appendSVGEye = (ox: number, oy: number, eyeType: 'tl' | 'tr' | 'bl') => {
        const eyeSize = 7 * cellSize;
        const outerRadius =
          config.cornerStyle === 'rounded'
            ? 1.5 * cellSize
            : config.cornerStyle === 'extra-rounded'
            ? 3.5 * cellSize
            : config.cornerStyle === 'outstrike'
            ? 2.5 * cellSize
            : 0;

        const innerRadius =
          config.cornerStyle === 'rounded'
            ? 0.5 * cellSize
            : config.cornerStyle === 'extra-rounded'
            ? 1.5 * cellSize
            : config.cornerStyle === 'outstrike'
            ? 0.5 * cellSize
            : 0;

        // Custom path generation or rect with rx
        let outerStr = '';
        if (config.cornerStyle === 'outstrike') {
          // Approximate with custom path or standard rects for simpler representation
          const rTopLeft = eyeType === 'tl' ? outerRadius : 0;
          const rTopRight = eyeType === 'tr' ? outerRadius : 0;
          const rBottomLeft = eyeType === 'bl' ? outerRadius : 0;
          outerStr = `<rect x="${ox}" y="${oy}" width="${eyeSize}" height="${eyeSize}" rx="${Math.max(rTopLeft, rTopRight, rBottomLeft)}" ry="${Math.max(rTopLeft, rTopRight, rBottomLeft)}" fill="${config.fgColor}" />`;
        } else if (outerRadius > 0) {
          outerStr = `<rect x="${ox}" y="${oy}" width="${eyeSize}" height="${eyeSize}" rx="${outerRadius}" ry="${outerRadius}" fill="${config.fgColor}" />`;
        } else {
          outerStr = `<rect x="${ox}" y="${oy}" width="${eyeSize}" height="${eyeSize}" fill="${config.fgColor}" />`;
        }

        // Inner cutout (if not transparent, draw in bg color)
        let middleStr = '';
        const midRadius = Math.max(0, outerRadius - cellSize);
        if (!config.transparentBg) {
          middleStr = `<rect x="${ox + cellSize}" y="${oy + cellSize}" width="${5 * cellSize}" height="${5 * cellSize}" rx="${midRadius}" ry="${midRadius}" fill="${config.bgColor}" />`;
        } else {
          // With transparent background, we can draw a mask or use compound paths.
          // For simplicity, we just use the background color if there is one, otherwise we don't draw cutout
          // and let standard render, but to prevent solid eye on transparency:
          // We can use a path with standard 'evenodd' fill rule!
          // Let's draw an SVG path with inner cutout:
          // In SVG, an outer rect and inner rect path with M/m will cut out nicely!
        }

        // To make it foolproof, let's represent eyes with clean concentric shapes
        let cutoutStr = '';
        if (config.transparentBg) {
          // We can build a composite path. For standard browser preview, a solid shape with a hole:
          cutoutStr = `<path fill-rule="evenodd" d="M ${ox} ${oy + outerRadius} A ${outerRadius} ${outerRadius} 0 0 1 ${ox + outerRadius} ${oy} H ${ox + eyeSize - outerRadius} A ${outerRadius} ${outerRadius} 0 0 1 ${ox + eyeSize} ${oy + outerRadius} V ${oy + eyeSize - outerRadius} A ${outerRadius} ${outerRadius} 0 0 1 ${ox + eyeSize - outerRadius} ${oy + eyeSize} H ${ox + outerRadius} A ${outerRadius} ${outerRadius} 0 0 1 ${ox} ${oy + eyeSize - outerRadius} Z M ${ox + cellSize} ${oy + cellSize + midRadius} V ${oy + 6 * cellSize - midRadius} A ${midRadius} ${midRadius} 0 0 0 ${ox + cellSize + midRadius} ${oy + 6 * cellSize} H ${ox + 6 * cellSize - midRadius} A ${midRadius} ${midRadius} 0 0 0 ${ox + 6 * cellSize} ${oy + 6 * cellSize - midRadius} V ${oy + cellSize + midRadius} A ${midRadius} ${midRadius} 0 0 0 ${ox + 6 * cellSize - midRadius} ${oy + cellSize} H ${ox + cellSize + midRadius} A ${midRadius} ${midRadius} 0 0 0 ${ox + cellSize} ${oy + cellSize + midRadius} Z" fill="${config.fgColor}" />`;
        } else {
          cutoutStr = outerStr + middleStr;
        }

        const innerStr = `<rect x="${ox + 2 * cellSize}" y="${oy + 2 * cellSize}" width="${3 * cellSize}" height="${3 * cellSize}" rx="${innerRadius}" ry="${innerRadius}" fill="${config.fgColor}" />`;

        return cutoutStr + innerStr;
      };

      paths += appendSVGEye(offset, offset, 'tl');
      paths += appendSVGEye(offset + (matrixSize - 7) * cellSize, offset, 'tr');
      paths += appendSVGEye(offset, offset + (matrixSize - 7) * cellSize, 'bl');

      return `<?xml version="1.0" encoding="utf-8"?>
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="${targetSize}" height="${targetSize}" viewBox="0 0 ${targetSize} ${targetSize}">
  ${bgRect}
  ${paths}
</svg>`;
    } catch {
      return '';
    }
  };

  const handleDownloadPNG = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${label.toLowerCase().replace(/\s+/g, '_')}_qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadSVG = () => {
    const svgString = generateSVGString();
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${label.toLowerCase().replace(/\s+/g, '_')}_qr.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyImage = async () => {
    if (!canvasRef.current) return;
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (!blob) return;
        try {
          await navigator.clipboard.write([
            new ClipboardItem({
              'image/png': blob,
            }),
          ]);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // Fallback if ClipboardItem not supported
          alert('Copy image not supported on this browser. Please right click the image to copy.');
        }
      });
    } catch {
      alert('Failed to copy image.');
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      alert('Failed to copy link.');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Shared QR Code from QRHub',
          text: `QR Code contents: ${value}`,
          url: value.startsWith('http') ? value : undefined,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback
      handleCopyLink();
    }
  };

  const handlePrint = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL();
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR Code - ${label}</title>
          <style>
            body {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
              font-family: system-ui, -apple-system, sans-serif;
            }
            .container {
              text-align: center;
              border: 2px dashed #ccc;
              padding: 40px;
              border-radius: 12px;
            }
            img {
              max-width: 350px;
              margin-bottom: 20px;
            }
            h1 {
              font-size: 24px;
              margin: 10px 0;
              color: #333;
            }
            p {
              font-size: 14px;
              color: #666;
              word-break: break-all;
              max-width: 400px;
            }
            @media print {
              .no-print { display: none; }
              body { height: auto; }
              .container { border: none; }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <img src="${dataUrl}" alt="QR Code" />
            <h1>${label}</h1>
            <p>${value}</p>
            <button class="no-print" onclick="window.print()" style="margin-top:20px; padding:10px 20px; background:#2563eb; color:white; border:none; border-radius:6px; cursor:pointer; font-weight:bold;">
              Print Now
            </button>
          </div>
          <script>
            window.onload = function() {
              // Auto trigger print
              setTimeout(function() {
                window.print();
              }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div id="qr-generator-container" className="flex flex-col items-center bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-100 dark:border-slate-800 shadow-sm transition-all duration-300">
      <div className="relative group flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/50 w-full aspect-square max-w-[320px]">
        {error ? (
          <div className="text-red-500 text-sm font-medium p-4 text-center">{error}</div>
        ) : (
          <div className="relative">
            <canvas
              ref={canvasRef}
              id="qr-canvas"
              className="w-full h-full max-w-[280px] object-contain select-none"
              style={{ imageRendering: 'pixelated' }}
            />
            <div className="absolute inset-0 bg-black/40 backdrop-blur-xs opacity-0 group-hover:opacity-100 flex items-center justify-center gap-3 rounded-xl transition-all duration-300">
              <button
                id="preview-eye-btn"
                onClick={handlePrint}
                title="Preview & Print"
                className="p-2.5 bg-white/95 text-slate-800 rounded-full hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-md"
              >
                <Eye size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="w-full text-center mt-5">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 line-clamp-1">{label}</h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-mono mt-1 line-clamp-1 break-all px-2 bg-slate-50 dark:bg-slate-950 py-1 rounded-md">
          {value || 'Empty data'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 w-full mt-6">
        <button
          id="download-png-btn"
          onClick={handleDownloadPNG}
          disabled={!value || !!error}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none text-white text-sm font-medium rounded-xl transition-all active:scale-[0.98] cursor-pointer shadow-sm shadow-blue-100 dark:shadow-none"
        >
          <Download size={16} />
          PNG
        </button>
        <button
          id="download-svg-btn"
          onClick={handleDownloadSVG}
          disabled={!value || !!error}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 disabled:pointer-events-none text-slate-700 dark:text-slate-200 text-sm font-medium rounded-xl transition-all active:scale-[0.98] cursor-pointer"
        >
          <Download size={16} />
          SVG
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 w-full mt-3">
        <button
          id="copy-img-btn"
          onClick={handleCopyImage}
          disabled={!value || !!error}
          title="Copy QR Image"
          className="flex flex-col items-center justify-center p-2.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
        >
          {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
          <span className="text-[10px] font-medium mt-1">Copy Img</span>
        </button>

        <button
          id="copy-link-btn"
          onClick={handleCopyLink}
          disabled={!value}
          title="Copy Link/Text"
          className="flex flex-col items-center justify-center p-2.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
        >
          {copiedLink ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
          <span className="text-[10px] font-medium mt-1">Copy Link</span>
        </button>

        <button
          id="print-qr-btn"
          onClick={handlePrint}
          disabled={!value || !!error}
          title="Print QR Code"
          className="flex flex-col items-center justify-center p-2.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
        >
          <Printer size={18} />
          <span className="text-[10px] font-medium mt-1">Print</span>
        </button>

        <button
          id="share-qr-btn"
          onClick={handleShare}
          disabled={!value}
          title="Share QR Code"
          className="flex flex-col items-center justify-center p-2.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
        >
          <Share2 size={18} />
          <span className="text-[10px] font-medium mt-1">Share</span>
        </button>
      </div>
    </div>
  );
}
