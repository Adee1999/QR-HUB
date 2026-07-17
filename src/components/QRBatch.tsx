import React, { useState } from 'react';
import { BatchItem, QRConfig } from '../types';
import QRCode from 'qrcode';
import { Upload, FileSpreadsheet, Play, CheckCircle2, AlertCircle, Download, Trash2, Printer } from 'lucide-react';

interface QRBatchProps {
  config: QRConfig;
}

export default function QRBatch({ config }: QRBatchProps) {
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Parse CSV text
  const parseCSV = (text: string) => {
    try {
      setError(null);
      const lines = text.split(/\r?\n/);
      const items: BatchItem[] = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Basic CSV parsing (comma-split, strip quotes)
        let parts = line.split(',');
        if (parts.length > 0) {
          const rawText = parts[0].replace(/^"|"$/g, '').trim();
          if (!rawText) continue;

          const label = parts[1] ? parts[1].replace(/^"|"$/g, '').trim() : `Item ${i + 1}`;
          items.push({
            id: `batch-${Date.now()}-${i}`,
            text: rawText,
            label: label,
            status: 'pending',
          });
        }
      }

      if (items.length === 0) {
        setError('No valid QR records found in the CSV. Make sure the first column contains the QR link or text.');
      } else {
        setBatchItems(items);
      }
    } catch {
      setError('Failed to parse CSV. Please check formatting (Comma-separated values).');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readAndParseFile(file);
  };

  const readAndParseFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(file);
  };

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
      readAndParseFile(e.dataTransfer.files[0]);
    }
  };

  // Generate QR code data URLs for all items
  const generateBatchQRs = async () => {
    setProcessing(true);
    const updated = [...batchItems];

    for (let i = 0; i < updated.length; i++) {
      const item = updated[i];
      try {
        // We use our qrcode package to generate a clean dataURL.
        // To make it look customized according to active config, we can draw on a temporary canvas,
        // but for high speed in batch, drawing a clean customized QR code or a high quality standard QR is best.
        // Let's render a custom styled QR code inside a temporary canvas!
        const qrDataUrl = await renderTemporaryCustomQR(item.text, config);
        updated[i] = {
          ...item,
          status: 'success',
          qrDataUrl,
        };
      } catch (err: any) {
        updated[i] = {
          ...item,
          status: 'error',
          error: err?.message || 'Failed',
        };
      }
      // Progressive update to UI
      setBatchItems([...updated]);
    }
    setProcessing(false);
  };

  // Render a customized QR onto an offscreen canvas to generate a beautiful PNG Data URL
  const renderTemporaryCustomQR = (text: string, conf: QRConfig): Promise<string> => {
    return new Promise((resolve, reject) => {
      try {
        const qr = QRCode.create(text, { errorCorrectionLevel: conf.errorCorrectionLevel });
        const { modules } = qr;
        const matrixSize = modules.size;

        const canvas = document.createElement('canvas');
        const canvasSize = 256; // Standard batch thumbnail size
        canvas.width = canvasSize;
        canvas.height = canvasSize;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }

        // Fill background
        if (!conf.transparentBg) {
          ctx.fillStyle = conf.bgColor;
          ctx.fillRect(0, 0, canvasSize, canvasSize);
        } else {
          ctx.clearRect(0, 0, canvasSize, canvasSize);
        }

        const marginCells = conf.margin;
        const totalCells = matrixSize + marginCells * 2;
        const cellSize = canvasSize / totalCells;
        const offset = marginCells * cellSize;

        ctx.fillStyle = conf.fgColor;

        const isFinderPattern = (r: number, c: number) => {
          if (r < 7 && c < 7) return 'tl';
          if (r < 7 && c >= matrixSize - 7) return 'tr';
          if (r >= matrixSize - 7 && c < 7) return 'bl';
          return null;
        };

        const drawEye = (ox: number, oy: number, eyeType: 'tl' | 'tr' | 'bl') => {
          const eyeSize = 7 * cellSize;
          const outerRadius =
            conf.cornerStyle === 'rounded'
              ? 1.5 * cellSize
              : conf.cornerStyle === 'extra-rounded'
              ? 3.5 * cellSize
              : conf.cornerStyle === 'outstrike'
              ? 2.5 * cellSize
              : 0;

          const innerRadius =
            conf.cornerStyle === 'rounded'
              ? 0.5 * cellSize
              : conf.cornerStyle === 'extra-rounded'
              ? 1.5 * cellSize
              : conf.cornerStyle === 'outstrike'
              ? 0.5 * cellSize
              : 0;

          // Outer Frame
          ctx.beginPath();
          if (outerRadius > 0) {
            if (conf.cornerStyle === 'outstrike') {
              const rTopLeft = eyeType === 'tl' ? outerRadius : 0;
              const rTopRight = eyeType === 'tr' ? outerRadius : 0;
              const rBottomLeft = eyeType === 'bl' ? outerRadius : 0;
              ctx.roundRect(ox, oy, eyeSize, eyeSize, [rTopLeft, rTopRight, 0, rBottomLeft]);
            } else {
              ctx.roundRect(ox, oy, eyeSize, eyeSize, outerRadius);
            }
          } else {
            ctx.rect(ox, oy, eyeSize, eyeSize);
          }
          ctx.fill();

          // Cutout Frame
          ctx.globalCompositeOperation = conf.transparentBg ? 'destination-out' : 'source-over';
          if (!conf.transparentBg) {
            ctx.fillStyle = conf.bgColor;
          }
          ctx.beginPath();
          const midRadius = outerRadius > 0 ? Math.max(0, outerRadius - cellSize) : 0;
          if (midRadius > 0) {
            if (conf.cornerStyle === 'outstrike') {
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

          // Inner Solid
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = conf.fgColor;
          ctx.beginPath();
          if (innerRadius > 0) {
            if (conf.cornerStyle === 'outstrike') {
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
        };

        // Draw cells
        for (let r = 0; r < matrixSize; r++) {
          for (let c = 0; c < matrixSize; c++) {
            if (isFinderPattern(r, c)) continue;
            if (modules.get(r, c)) {
              const cx = offset + c * cellSize;
              const cy = offset + r * cellSize;
              ctx.beginPath();
              if (conf.dotStyle === 'dots') {
                ctx.arc(cx + cellSize / 2, cy + cellSize / 2, (cellSize / 2) * 0.85, 0, 2 * Math.PI);
                ctx.fill();
              } else if (conf.dotStyle === 'rounded') {
                ctx.roundRect(cx + cellSize * 0.05, cy + cellSize * 0.05, cellSize * 0.9, cellSize * 0.9, cellSize * 0.25);
                ctx.fill();
              } else if (conf.dotStyle === 'classy') {
                ctx.moveTo(cx + cellSize / 2, cy + cellSize * 0.05);
                ctx.lineTo(cx + cellSize * 0.95, cy + cellSize / 2);
                ctx.lineTo(cx + cellSize / 2, cy + cellSize * 0.95);
                ctx.lineTo(cx + cellSize * 0.05, cy + cellSize / 2);
                ctx.closePath();
                ctx.fill();
              } else {
                ctx.rect(cx, cy, cellSize, cellSize);
                ctx.fill();
              }
            }
          }
        }

        // Draw Eyes
        drawEye(offset, offset, 'tl');
        drawEye(offset + (matrixSize - 7) * cellSize, offset, 'tr');
        drawEye(offset, offset + (matrixSize - 7) * cellSize, 'bl');

        resolve(canvas.toDataURL('image/png'));
      } catch (err) {
        reject(err);
      }
    });
  };

  const handleDownloadAll = () => {
    // Users can click on individual items to download, or we can open them in a printing layout.
    // For single zip download, standard client-side zip requires JSZip, but a gorgeous printable page is natively supported
    // and fulfills the multiple print on A4 sheet perfectly.
    // Let's create an easy trigger for printing them as grid labels!
    handlePrintLabels();
  };

  const handlePrintLabels = () => {
    const activeItems = batchItems.filter((i) => i.status === 'success' && i.qrDataUrl);
    if (activeItems.length === 0) {
      alert('Please run the batch generator first to build the QR Codes.');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    let cardsHTML = '';
    activeItems.forEach((item) => {
      cardsHTML += `
        <div class="label-card">
          <img src="${item.qrDataUrl}" alt="QR" />
          <div class="label-title">${item.label}</div>
          <div class="label-subtitle">${item.text}</div>
        </div>
      `;
    });

    printWindow.document.write(`
      <html>
        <head>
          <title>A4 Batch QR Labels - QRHub</title>
          <style>
            body {
              margin: 0;
              padding: 20px;
              font-family: system-ui, -apple-system, sans-serif;
              background: #f3f4f6;
            }
            .grid-container {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 15px;
              max-width: 210mm; /* standard A4 width */
              margin: 0 auto;
              background: white;
              padding: 20px;
              border-radius: 8px;
              box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
            }
            .label-card {
              border: 1px solid #e5e7eb;
              padding: 15px;
              text-align: center;
              border-radius: 8px;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              page-break-inside: avoid;
              background: white;
            }
            .label-card img {
              width: 130px;
              height: 130px;
              object-contain;
              margin-bottom: 10px;
            }
            .label-title {
              font-size: 13px;
              font-weight: bold;
              color: #111827;
              line-clamp: 1;
              word-break: break-all;
            }
            .label-subtitle {
              font-size: 10px;
              color: #6b7280;
              word-break: break-all;
              margin-top: 4px;
              font-family: monospace;
              line-clamp: 1;
            }
            .no-print-bar {
              background: #1e293b;
              color: white;
              padding: 15px 20px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 20px;
              border-radius: 8px;
              max-width: 210mm;
              margin-left: auto;
              margin-right: auto;
            }
            .btn {
              background: #2563eb;
              color: white;
              border: none;
              padding: 8px 16px;
              border-radius: 6px;
              cursor: pointer;
              font-weight: bold;
              font-size: 13px;
            }
            @media print {
              .no-print-bar { display: none; }
              body { background: white; padding: 0; }
              .grid-container { box-shadow: none; border-radius: 0; padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="no-print-bar">
            <div>
              <span style="font-weight:bold; font-size: 15px;">A4 Sticker Label Sheet (3-Column Grid)</span>
              <p style="margin: 4px 0 0 0; font-size:11px; color:#cbd5e1;">Ready to print multiple QR labels onto sticky back paper sheets.</p>
            </div>
            <button class="btn" onclick="window.print()">Print A4 Sheet</button>
          </div>
          <div class="grid-container">
            ${cardsHTML}
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 600);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const removeItem = (id: string) => {
    setBatchItems(batchItems.filter((item) => item.id !== id));
  };

  const handleDownloadItem = (item: BatchItem) => {
    if (!item.qrDataUrl) return;
    const a = document.createElement('a');
    a.href = item.qrDataUrl;
    a.download = `${item.label.toLowerCase().replace(/\s+/g, '_')}_qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div id="batch-generator-container" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <FileSpreadsheet size={20} className="text-blue-500" />
          Batch QR Code Generator
        </h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Import CSV to generate and print multiple custom QR codes at once</p>
      </div>

      {error && (
        <div className="mb-5 p-3.5 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-xl text-xs font-medium flex items-center gap-2 border border-red-100/50 dark:border-red-900/10">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {batchItems.length === 0 ? (
        /* Dropzone */
        <div
          id="csv-drop-zone"
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-8 md:p-12 text-center transition-all ${
            dragActive ? 'border-blue-500 bg-blue-50/10' : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="w-12 h-12 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-2xl flex items-center justify-center mx-auto text-slate-500 mb-4">
            <Upload size={22} />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Upload CSV File</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
            Drag & drop or select your comma-separated `.csv` file. 
            The 1st column must be QR contents (URL/text), and the 2nd column can be the label.
          </p>

          <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
            <label className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer transition-all active:scale-95 shadow-xs">
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              Select CSV File
            </label>
            <button
              id="download-demo-csv"
              onClick={() => {
                const csvContent = 'data:text/csv;charset=utf-8,https://google.com,Google Search\nhttps://wa.me/15550000000,WhatsApp Chat\nhttps://qrhub.io,QRHub Official';
                const encodedUri = encodeURI(csvContent);
                const a = document.createElement('a');
                a.href = encodedUri;
                a.download = 'qrhub_demo_batch.csv';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
              }}
              className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl cursor-pointer transition-all"
            >
              Get Demo CSV Template
            </button>
          </div>
        </div>
      ) : (
        /* Items Table */
        <div id="batch-table-view" className="space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {batchItems.length} records imported
            </span>
            <div className="flex items-center gap-2">
              <button
                id="reset-batch-btn"
                onClick={() => setBatchItems([])}
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-600 dark:text-slate-400 hover:text-red-500 border border-slate-100 dark:border-slate-800 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Clear All
              </button>
              <button
                id="generate-batch-action"
                onClick={generateBatchQRs}
                disabled={processing}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-blue-100 dark:shadow-none"
              >
                <Play size={13} fill="currentColor" />
                {processing ? 'Generating...' : 'Build Batch QR Codes'}
              </button>
            </div>
          </div>

          <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden max-h-[350px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="p-3">Preview</th>
                  <th className="p-3">Label Name</th>
                  <th className="p-3">Data / Link</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">
                {batchItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="p-3 w-16">
                      {item.qrDataUrl ? (
                        <img
                          src={item.qrDataUrl}
                          alt="QR Thumbnail"
                          className="w-9 h-9 rounded-md border border-slate-100 dark:border-slate-800/80 p-0.5 bg-white select-none"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 flex items-center justify-center text-slate-300 dark:text-slate-700">
                          ?
                        </div>
                      )}
                    </td>
                    <td className="p-3 font-semibold line-clamp-1 max-w-[120px] truncate mt-3">{item.label}</td>
                    <td className="p-3 font-mono truncate max-w-[160px]" title={item.text}>
                      {item.text}
                    </td>
                    <td className="p-3">
                      {item.status === 'pending' && (
                        <span className="px-2 py-0.5 bg-slate-50 dark:bg-slate-950 text-slate-500 border border-slate-100 dark:border-slate-800 rounded-full text-[10px] font-bold">
                          Ready
                        </span>
                      )}
                      {item.status === 'success' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 dark:bg-green-950/20 text-green-600 rounded-full text-[10px] font-bold">
                          <CheckCircle2 size={10} />
                          Ready
                        </span>
                      )}
                      {item.status === 'error' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-full text-[10px] font-bold">
                          <AlertCircle size={10} />
                          Failed
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {item.qrDataUrl && (
                          <button
                            id={`dl-batch-item-${item.id}`}
                            onClick={() => handleDownloadItem(item)}
                            className="p-1.5 text-slate-500 hover:text-blue-500 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-md cursor-pointer"
                            title="Download PNG"
                          >
                            <Download size={13} />
                          </button>
                        )}
                        <button
                          id={`del-batch-item-${item.id}`}
                          onClick={() => removeItem(item.id)}
                          className="p-1.5 text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md cursor-pointer"
                          title="Remove Record"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {batchItems.some((i) => i.status === 'success') && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-2xl gap-4">
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1">
                  <Printer size={15} className="text-blue-500" />
                  Print Batch Stickers/Labels
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Prints all generated batch QR codes onto single or multiple A4 grid sticker sheets.
                </p>
              </div>
              <button
                id="print-batch-labels"
                onClick={handlePrintLabels}
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl flex items-center gap-1.5 self-start sm:self-center transition-all cursor-pointer shadow-xs"
              >
                <Printer size={14} />
                Print A4 Labels Sheet
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
