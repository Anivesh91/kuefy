import React, { useState, useRef } from 'react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import {
  Printer,
  Download,
  Copy,
  Check,
  X,
  QrCode,
  ExternalLink,
  Sparkles,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';

export const QrStandeeModal = ({ isOpen, onClose, organization }) => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [format, setFormat] = useState('standee'); // 'standee' | 'poster'
  const printRef = useRef(null);
  const qrCanvasRef = useRef(null);

  if (!isOpen || !organization) return null;

  const origin = window.location.origin;
  const targetUrl = `${origin}/customer/organizations/${organization.slug}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPng = () => {
    try {
      setDownloading(true);

      // Create an offscreen canvas to generate a high-res printable poster image (1200 x 1600 px)
      const canvas = document.createElement('canvas');
      const width = 1200;
      const height = format === 'standee' ? 1600 : 1700;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      // 1. Background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      // Outer border
      ctx.lineWidth = 16;
      ctx.strokeStyle = '#09090B';
      ctx.strokeRect(30, 30, width - 60, height - 60);

      // Inner thin accent border
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#E4E4E7';
      ctx.strokeRect(46, 46, width - 92, height - 92);

      // 2. Header Pill: "VIRTUAL QUEUE"
      ctx.fillStyle = '#09090B';
      ctx.beginPath();
      ctx.roundRect(width / 2 - 190, 80, 380, 56, 28);
      ctx.fill();

      ctx.fillStyle = '#10B981';
      ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SCAN TO JOIN QUEUE', width / 2, 115);

      // 3. Organization Name
      ctx.fillStyle = '#09090B';
      ctx.font = 'bold 54px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const orgName = organization.name || 'Our Store';
      // Truncate if too long
      const displayOrgName = orgName.length > 32 ? orgName.slice(0, 30) + '...' : orgName;
      ctx.fillText(displayOrgName, width / 2, 220);

      // Category / Location subtitle
      ctx.fillStyle = '#4D5E53';
      ctx.font = '500 24px -apple-system, BlinkMacSystemFont, sans-serif';
      const locationText = [organization.category, organization.address?.city]
        .filter(Boolean)
        .join(' • ');
      ctx.fillText(locationText || 'Walk-in Welcome', width / 2, 265);

      // 4. White QR Box
      const qrBoxSize = 560;
      const qrBoxX = (width - qrBoxSize) / 2;
      const qrBoxY = 320;

      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
      ctx.shadowBlur = 30;
      ctx.shadowOffsetY = 12;
      ctx.beginPath();
      ctx.roundRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 32);
      ctx.fill();

      // Reset shadow
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#E8E1D5';
      ctx.stroke();

      // Draw QR Canvas inside box
      const sourceQrCanvas = qrCanvasRef.current?.querySelector('canvas');
      if (sourceQrCanvas) {
        const qrSize = 460;
        const qrX = (width - qrSize) / 2;
        const qrY = qrBoxY + (qrBoxSize - qrSize) / 2;
        ctx.drawImage(sourceQrCanvas, qrX, qrY, qrSize, qrSize);
      }

      // 5. Instruction Steps
      const stepsY = qrBoxY + qrBoxSize + 70;
      ctx.fillStyle = '#09090B';
      ctx.font = 'bold 28px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('HOW IT WORKS', width / 2, stepsY);

      const steps = [
        '1. Open Camera or Google Lens to scan',
        '2. Select your service & take a virtual ticket',
        '3. Relax anywhere — we chime when your turn arrives',
      ];

      ctx.fillStyle = '#33443B';
      ctx.font = '22px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      steps.forEach((step, i) => {
        ctx.fillText(step, width / 2, stepsY + 50 + i * 44);
      });

      // 6. Footer Branding
      const footerY = height - 100;
      ctx.fillStyle = '#77887E';
      ctx.font = '500 20px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Powered by Kuefy • No app download required', width / 2, footerY);

      // Trigger download
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${organization.slug || 'kuefy'}-counter-qr-standee.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error('Failed to export PNG', err);
      alert('Could not download image. You can use the Print button instead.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      {/* Print Specific CSS */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #kuefy-printable-area, #kuefy-printable-area * {
            visibility: visible !important;
          }
          #kuefy-printable-area {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            margin: 0 !important;
            padding: 2.5rem !important;
            background: #FFFFFF !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: center !important;
            align-items: center !important;
            box-sizing: border-box !important;
            z-index: 999999 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Modal Backdrop */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm no-print overflow-y-auto">
        <div className="relative w-full max-w-2xl bg-white dark:bg-[#111114] rounded-3xl shadow-2xl border border-zinc-200 dark:border-white/10 overflow-hidden my-8">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] rounded-2xl shadow-xs">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-[#09090B] dark:text-white">
                  Counter QR Standee & Poster
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Print or download to display at your reception desk or entrance.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full text-zinc-400 hover:text-[#09090B] dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-zinc-50/70 dark:bg-white/[0.02] border-b border-zinc-200/70 dark:border-white/[0.08]">
            {/* Format Toggle */}
            <div className="flex items-center p-1 bg-zinc-200/60 dark:bg-white/[0.06] rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setFormat('standee')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  format === 'standee'
                    ? 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Table Standee (4×6)
              </button>
              <button
                type="button"
                onClick={() => setFormat('poster')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  format === 'poster'
                    ? 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Wall Poster (A4)
              </button>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-white/[0.06] text-[#09090B] dark:text-zinc-200 border border-zinc-200 dark:border-white/10 rounded-xl text-xs font-medium transition-all cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      Copied!
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Copy URL</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={downloading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-white/[0.06] text-[#09090B] dark:text-white border border-zinc-200 dark:border-white/10 rounded-xl text-xs font-semibold transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{downloading ? 'Exporting...' : 'Save PNG'}</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#10B981] hover:bg-[#059669] text-[#09090B] rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
          </div>

          {/* Standee Preview Window */}
          <div className="p-6 sm:p-8 flex justify-center bg-zinc-100 dark:bg-black/40 overflow-y-auto max-h-[62vh]">
            <div
              id="kuefy-printable-area"
              ref={printRef}
              className={`w-full bg-white text-[#09090B] rounded-3xl border-4 border-[#09090B] p-6 sm:p-8 shadow-xl flex flex-col items-center text-center transition-all ${
                format === 'standee' ? 'max-w-md' : 'max-w-lg py-10'
              }`}
            >
              {/* Standee Pill */}
              <div className="inline-flex items-center gap-1.5 px-4 py-1 bg-[#09090B] text-[#10B981] rounded-full text-[11px] font-mono font-bold tracking-widest uppercase mb-4">
                <Sparkles className="w-3 h-3" />
                <span>SCAN TO JOIN QUEUE</span>
              </div>

              {/* Organization Heading */}
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#09090B] mb-1">
                {organization.name}
              </h2>
              <p className="text-xs sm:text-sm font-medium text-zinc-500 mb-6">
                {[organization.category, organization.address?.city]
                  .filter(Boolean)
                  .join(' • ') || 'Walk-in Welcome'}
              </p>

              {/* QR Code Container */}
              <div
                ref={qrCanvasRef}
                className="relative p-5 bg-white rounded-3xl border border-zinc-200 shadow-md mb-6"
              >
                <QRCodeCanvas
                  value={targetUrl}
                  size={format === 'standee' ? 220 : 260}
                  level="H"
                  includeMargin={false}
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-10 h-10 bg-[#09090B] border-2 border-white rounded-xl flex items-center justify-center shadow-sm">
                    <span className="font-mono font-black text-[#10B981] text-base leading-none">
                      K
                    </span>
                  </div>
                </div>
              </div>

              {/* Step by step guide */}
              <div className="w-full max-w-xs space-y-2 mb-6">
                <div className="text-[10px] font-mono font-bold tracking-widest text-zinc-500 uppercase">
                  HOW IT WORKS
                </div>
                <div className="text-xs text-zinc-700 space-y-1.5 text-left bg-zinc-50 rounded-2xl p-3.5 border border-zinc-200">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#09090B] text-white text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span>Scan with Camera or Google Lens</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#09090B] text-white text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span>Select service & get virtual ticket</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#10B981] text-[#09090B] text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span>Wait anywhere — we chime on your turn</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-zinc-200 w-full flex items-center justify-between text-[10px] font-mono text-zinc-500">
                <span>kuefy.com</span>
                <span className="font-semibold text-[#09090B]">
                  No app download needed
                </span>
              </div>
            </div>
          </div>

          {/* Bottom helper */}
          <div className="px-6 py-4 bg-zinc-50 dark:bg-white/[0.02] border-t border-zinc-200/70 dark:border-white/[0.08] flex items-center justify-between text-xs text-zinc-500">
            <span className="truncate max-w-sm font-mono text-[11px] text-[#09090B] dark:text-zinc-300">
              {targetUrl}
            </span>
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold hover:underline shrink-0"
            >
              <span>Test View</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </>
  );
};
