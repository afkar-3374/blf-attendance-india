import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { QrCode, X, Copy, Check, Download, Smartphone } from 'lucide-react';

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({ isOpen, onClose }) => {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const currentUrl = window.location.href;

  useEffect(() => {
    if (isOpen) {
      QRCode.toDataURL(currentUrl, {
        width: 280,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('QR generation error:', err));
    }
  }, [isOpen, currentUrl]);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="neo-box w-full max-w-sm p-6 relative bg-white dark:bg-slate-900 shadow-[8px_8px_0px_0px_#000] text-center space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-[2.5px] border-black">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#3b82f6] text-white border border-black flex items-center justify-center font-black">
              <QrCode className="w-4 h-4" />
            </div>
            <h3 className="text-base font-black italic uppercase text-black dark:text-white">
              MOBILE SCAN QR
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full border-[2px] border-black bg-slate-100 flex items-center justify-center hover:bg-slate-200"
          >
            <X className="w-3.5 h-3.5 text-black" />
          </button>
        </div>

        {/* QR Code Container */}
        <div className="neo-box p-3 bg-white inline-block mx-auto border-[2.5px] border-black shadow-[4px_4px_0px_0px_#000]">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Page QR Code" className="w-56 h-56 mx-auto" />
          ) : (
            <div className="w-56 h-56 flex items-center justify-center text-xs font-mono font-bold">
              Generating QR...
            </div>
          )}
        </div>

        <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300 flex items-center justify-center gap-1.5">
          <Smartphone className="w-4 h-4 text-[#3b82f6]" />
          <span>Scan with phone camera to open portal</span>
        </div>

        {/* Actions */}
        <div className="pt-2 flex items-center justify-center gap-2">
          <button
            onClick={handleCopyLink}
            className="neo-pill-btn text-xs py-2 px-4 bg-slate-100 text-black flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'COPIED!' : 'COPY LINK'}</span>
          </button>

          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download="blf_attendance_qr.png"
              className="neo-pill-btn neo-pill-teal text-xs py-2 px-4 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>SAVE QR</span>
            </a>
          )}
        </div>

      </div>
    </div>
  );
};
