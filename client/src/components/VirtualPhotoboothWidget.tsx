import React, { useEffect, useRef, useState } from 'react';
import { Camera, Download, RefreshCw, Upload, X } from 'lucide-react';
import { assetUrl } from '../utils/assets';

interface VirtualPhotoboothWidgetProps {
  coupleTitle: string;
  eventDate: string;
  primaryColor: string;
  accentColor: string;
  displayFont: string;
  brandName: string;
}

export const VirtualPhotoboothWidget: React.FC<VirtualPhotoboothWidgetProps> = ({
  coupleTitle,
  eventDate,
  primaryColor,
  accentColor,
  displayFont,
  brandName,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [framedDataUrl, setFramedDataUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => () => stopCamera(), []);

  const startCamera = async () => {
    setCameraError(null);
    setFramedDataUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 1200 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setCameraError(
        'Kamera tidak tersedia atau izin ditolak. Gunakan tombol "Unggah Foto dari HP" di sebelahnya.'
      );
    }
  };

  const renderFramedPhoto = (source: HTMLImageElement | HTMLVideoElement, srcW: number, srcH: number) => {
    setRendering(true);
    const canvas = document.createElement('canvas');
    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Outer formal polaroid/editorial card background
    ctx.fillStyle = accentColor || '#F3EDE1';
    ctx.fillRect(0, 0, W, H);

    // Subtle double gold/primary hairline border
    ctx.strokeStyle = primaryColor || '#748274';
    ctx.lineWidth = 6;
    ctx.strokeRect(26, 26, W - 52, H - 52);

    // Photo viewport area
    const padX = 64;
    const padTop = 70;
    const photoW = W - padX * 2;
    const photoH = 980;

    // Center-crop source into photoW x photoH
    const targetRatio = photoW / photoH;
    const srcRatio = srcW / srcH;
    let sx = 0;
    let sy = 0;
    let sw = srcW;
    let sh = srcH;
    if (srcRatio > targetRatio) {
      sw = srcH * targetRatio;
      sx = (srcW - sw) / 2;
    } else {
      sh = srcW / targetRatio;
      sy = (srcH - sh) / 2;
    }

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(padX, padTop, photoW, photoH, 24);
    ctx.clip();
    ctx.drawImage(source, sx, sy, sw, sh, padX, padTop, photoW, photoH);
    ctx.restore();

    // Crisp inner photo outline
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(padX, padTop, photoW, photoH, 24);
    ctx.stroke();

    // Couple Title & Wedding Date footer caption
    ctx.fillStyle = primaryColor || '#353535';
    ctx.textAlign = 'center';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText(coupleTitle, W / 2, padTop + photoH + 92);

    ctx.font = '500 28px system-ui, sans-serif';
    ctx.fillStyle = '#555555';
    ctx.fillText(eventDate, W / 2, padTop + photoH + 142);

    // Subtle Momenta Photobooth stamp
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillStyle = '#888888';
    ctx.fillText(`VIRTUAL PHOTOBOOTH • ${brandName.toUpperCase()}`, W / 2, H - 64);

    // Overlay Momenta transparent dark logo subtly in top-right of photo if loaded
    const logoImg = new Image();
    logoImg.crossOrigin = 'anonymous';
    logoImg.onload = () => {
      const lw = 110;
      const lh = (logoImg.height / logoImg.width) * lw;
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.drawImage(logoImg, padX + photoW - lw - 24, padTop + 20, lw, lh);
      ctx.restore();
      setFramedDataUrl(canvas.toDataURL('image/png'));
      setRendering(false);
    };
    logoImg.onerror = () => {
      setFramedDataUrl(canvas.toDataURL('image/png'));
      setRendering(false);
    };
    logoImg.src = assetUrl('/logo/momenta-logo-white.png');
  };

  const handleCaptureFromCamera = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    renderFramedPhoto(v, v.videoWidth, v.videoHeight);
    stopCamera();
  };

  const handleFileUpload = (file: File) => {
    stopCamera();
    setCameraError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => renderFramedPhoto(img, img.naturalWidth, img.naturalHeight);
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mx-auto mt-16 max-w-[780px] rounded-[22px] border border-white/25 bg-black/15 px-5 py-9 text-center backdrop-blur-xs sm:px-8">
      <div className="flex flex-col items-center">
        <span className="text-[15px] font-semibold uppercase tracking-[0.16em] text-white/85">
          MOMENTA VIRTUAL BOOTH
        </span>
        <h3
          className="mt-1 text-[34px] leading-tight sm:text-[44px]"
          style={{ fontFamily: displayFont, color: accentColor }}
        >
          Virtual Photobooth
        </h3>
        <p className="mt-2 max-w-[560px] text-[17px] leading-relaxed text-white/90">
          Abadikan momen bahagiamu! Ambil foto selfie atau unggah foto dari HP untuk mendapatkan bingkai foto eksklusif <strong>{coupleTitle}</strong>.
        </p>
      </div>

      {/* Controls */}
      {!cameraActive && !framedDataUrl && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startCamera}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-[16px] font-bold shadow-lg transition hover:scale-[1.03]"
            style={{ backgroundColor: accentColor, color: primaryColor }}
          >
            <Camera className="h-4 w-4" />
            Buka Kamera Selfie
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/50 bg-white/10 px-6 py-3 text-[16px] font-semibold text-white transition hover:bg-white/20">
            <Upload className="h-4 w-4" />
            Unggah Foto dari HP
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f);
              }}
            />
          </label>
        </div>
      )}

      {cameraError && (
        <p className="mt-4 rounded-xl bg-black/30 px-4 py-2.5 text-[15px] text-amber-100">
          {cameraError}
        </p>
      )}

      {/* Live Camera Viewfinder */}
      {cameraActive && (
        <div className="mx-auto mt-6 max-w-[360px] space-y-4">
          <div className="overflow-hidden rounded-2xl border-2 border-white/70 bg-black shadow-2xl">
            <video
              ref={videoRef}
              playsInline
              muted
              className="aspect-[4/5] w-full scale-x-[-1] object-cover"
            />
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCaptureFromCamera}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-3 text-[16px] font-bold shadow-lg"
              style={{ backgroundColor: accentColor, color: primaryColor }}
            >
              <Camera className="h-4 w-4" />
              Ambil Foto
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/40 px-4 py-3 text-[15px] text-white hover:bg-white/15"
            >
              <X className="h-4 w-4" />
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Result Framed Photo */}
      {rendering && (
        <p className="mt-6 text-[16px] text-white/85">Menyiapkan bingkai foto eksklusif...</p>
      )}

      {framedDataUrl && (
        <div className="mx-auto mt-6 max-w-[340px] space-y-4">
          <img
            src={framedDataUrl}
            alt="Hasil Virtual Photobooth"
            className="w-full rounded-xl shadow-2xl ring-2 ring-white/40"
          />
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={framedDataUrl}
              download={`momenta-photobooth-${coupleTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`}
              className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[16px] font-bold shadow-lg transition hover:scale-[1.03]"
              style={{ backgroundColor: accentColor, color: primaryColor }}
            >
              <Download className="h-4 w-4" />
              Simpan Foto
            </a>
            <button
              type="button"
              onClick={() => setFramedDataUrl(null)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/45 px-5 py-2.5 text-[15px] font-medium text-white hover:bg-white/15"
            >
              <RefreshCw className="h-4 w-4" />
              Foto Lagi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
