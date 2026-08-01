import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, Download, Smartphone, Share2, ExternalLink, Code } from 'lucide-react';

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
        width: 300,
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
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(currentUrl).catch(() => fallbackCopyText());
      } else {
        fallbackCopyText();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      fallbackCopyText();
    }
  };

  const fallbackCopyText = () => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = currentUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.warn('Copy fallback error:', e);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Better Life Foundation India - Attendance Portal',
          text: 'Check out the Better Life Foundation India Attendance & Field Tracking Portal',
          url: currentUrl
        });
      } catch (err) {
        console.log('Native share error/cancelled:', err);
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="neo-box w-full max-w-md p-6 relative bg-white dark:bg-slate-900 shadow-[8px_8px_0px_0px_#000] text-center space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-[2.5px] border-black">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#3b82f6] text-white border-[2px] border-black flex items-center justify-center font-black shadow-[2px_2px_0px_0px_#000]">
              <Share2 className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="text-base font-black italic uppercase text-black dark:text-white leading-tight">
                SHARE PAGE & SCAN QR
              </h3>
              <p className="text-[10px] font-mono font-bold text-slate-500">
                Better Life Foundation India Portal
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border-[2px] border-black bg-slate-100 flex items-center justify-center hover:bg-slate-200"
          >
            <X className="w-4 h-4 text-black" />
          </button>
        </div>

        {/* QR Code Box */}
        <div className="neo-box p-3.5 bg-white inline-block mx-auto border-[2.5px] border-black shadow-[5px_5px_0px_0px_#000]">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Portal QR Code" className="w-60 h-60 mx-auto" />
          ) : (
            <div className="w-60 h-60 flex items-center justify-center text-xs font-mono font-bold">
              Generating QR...
            </div>
          )}
        </div>

        <div className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5">
          <Smartphone className="w-4 h-4 text-[#3b82f6]" />
          <span>Scan with phone camera to open portal</span>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleNativeShare}
            className="neo-pill-btn neo-pill-primary text-xs py-2.5 px-3 flex items-center justify-center gap-1.5 w-full"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>SHARE PAGE</span>
          </button>

          <button
            onClick={handleCopyLink}
            className="neo-pill-btn bg-white text-black text-xs py-2.5 px-3 flex items-center justify-center gap-1.5 w-full"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'COPIED!' : 'COPY LINK'}</span>
          </button>
        </div>

        {qrDataUrl && (
          <div>
            <a
              href={qrDataUrl}
              download="blf_attendance_qr.png"
              className="neo-pill-btn neo-pill-teal text-xs py-2 px-4 inline-flex items-center gap-1.5 w-full justify-center"
            >
              <Download className="w-3.5 h-3.5" />
              <span>DOWNLOAD QR IMAGE</span>
            </a>
          </div>
        )}

        {/* GitHub Author Credits */}
        <div className="pt-3 border-t-[2px] border-black text-[11px] font-mono font-bold text-slate-600 dark:text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Code className="w-3.5 h-3.5 text-emerald-600" />
            Mohammed Afkar M A
          </span>
          <a
            href="https://afkar-3374.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#3b82f6] hover:underline flex items-center gap-1 font-black"
          >
            <span>afkar-3374.github.io</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

      </div>
    </div>
  );
};
