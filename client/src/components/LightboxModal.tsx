import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { assetUrl } from '../utils/assets';

interface LightboxModalProps {
  images: string[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  images,
  index,
  onClose,
  onChangeIndex,
}) => {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((index + 1) % images.length);
      if (e.key === 'ArrowLeft') onChangeIndex((index - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [index, images.length, onClose, onChangeIndex]);

  if (index === null || !images[index]) return null;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/92 text-white backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Galeri Foto"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between px-5 py-4"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="font-poppins text-sm font-medium text-white/85">
          {index + 1} / {images.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="cursor-pointer rounded-full p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
            aria-label={zoomed ? 'Perkecil' : 'Perbesar'}
          >
            {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="cursor-pointer rounded-full p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
            aria-label="Layar Penuh"
          >
            <Maximize2 className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Photo Stage */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-12 pb-8">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangeIndex((index - 1 + images.length) % images.length);
          }}
          className="absolute left-3 z-10 cursor-pointer rounded-full bg-white/10 p-3 text-white transition hover:bg-white/25 sm:left-6"
          aria-label="Foto Sebelumnya"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <img
          src={assetUrl(images[index])}
          alt={`Galeri ${index + 1}`}
          onClick={(e) => {
            e.stopPropagation();
            setZoomed((z) => !z);
          }}
          className={`max-h-[82vh] max-w-full rounded-lg object-contain shadow-2xl transition-transform duration-300 ${
            zoomed ? 'scale-135 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
          }`}
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangeIndex((index + 1) % images.length);
          }}
          className="absolute right-3 z-10 cursor-pointer rounded-full bg-white/10 p-3 text-white transition hover:bg-white/25 sm:right-6"
          aria-label="Foto Berikutnya"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};
