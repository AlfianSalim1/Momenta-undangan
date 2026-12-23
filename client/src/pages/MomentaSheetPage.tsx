import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  ExternalLink,
  FolderUp,
  Layers,
  MessageCircle,
  Play,
  ShoppingBag,
  X,
} from 'lucide-react';
import { MomentaLogo } from '../components/MomentaLogo';
import { assetUrl } from '../utils/assets';
import {
  buildAddonSpecialWaUrl,
  DEFAULT_ADMIN_WA_DISPLAY,
  toEmbedVideoUrl,
  VIDEO_EXPLAIN_GALERI_URL,
  VIDEO_EXPLAIN_PHOTOBOOTH_URL,
} from '../utils/orderSync';

export type MomentaSheetKey = 'galeri-contoh' | 'fotobooth-momenta';

interface MomentaSheetPageProps {
  sheet: MomentaSheetKey;
}

const SHEET_META: Record<
  MomentaSheetKey,
  {
    pageTitle: string;
    label: string;
    addonName: string;
    addonPrice: number;
    appPath: string;
    videoUrl: string;
    videoHeading: string;
  }
> = {
  'galeri-contoh': {
    pageTitle: 'Contoh Galeri Foto Tamu — Momenta Photobooth',
    label: 'Contoh Galeri Drive',
    addonName: 'Galeri Drive Foto dari HP Tamu',
    addonPrice: 50000,
    appPath: '/apps/galeri-contoh/index.html',
    videoUrl: VIDEO_EXPLAIN_GALERI_URL,
    videoHeading: 'Video Penjelasan — Galeri Drive Foto dari HP Tamu (+ Rp 50.000)',
  },
  'fotobooth-momenta': {
    pageTitle: 'Contoh Virtual Photobooth — Momenta Photobooth',
    label: 'Contoh Virtual Photobooth',
    addonName: 'Virtual Photobooth',
    addonPrice: 50000,
    appPath: '/apps/fotobooth-momenta/index.html',
    videoUrl: VIDEO_EXPLAIN_PHOTOBOOTH_URL,
    videoHeading: 'Video Penjelasan — Virtual Photobooth (+ Rp 50.000)',
  },
};

export const MomentaSheetPage: React.FC<MomentaSheetPageProps> = ({ sheet }) => {
  const meta = SHEET_META[sheet];
  const [showVideoModal, setShowVideoModal] = useState(false);

  useEffect(() => {
    document.title = meta.pageTitle;
  }, [meta.pageTitle]);

  const appHref = assetUrl(meta.appPath);
  const videoEmbed = toEmbedVideoUrl(meta.videoUrl);
  const waHref = buildAddonSpecialWaUrl({
    addonName: meta.addonName,
    addonPrice: meta.addonPrice,
  });

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#1E2421] text-[#F8F6F1]">
      {/* Unified Momenta Parent Sheet Switcher Header */}
      <header className="shrink-0 border-b-2 border-[#C9A96E]/60 bg-[#1E2421]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <MomentaLogo variant="cream" className="h-8 w-auto sm:h-9" />
              <div className="hidden md:block">
                <p className="font-cormorant text-[16px] font-bold leading-none tracking-wide text-[#F3EDE1]">
                  Momenta Photobooth
                </p>
                <p className="font-jakarta mt-0.5 text-[9px] uppercase tracking-[0.2em] text-[#C9A96E]">
                  Web Induk • {meta.label}
                </p>
              </div>
            </Link>

            {/* Multi-Sheet Switcher Tabs */}
            <nav
              aria-label="Halaman Web Induk Momenta"
              className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1"
            >
              <Link
                to="/katalog"
                className="font-jakarta inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#E5DFD2] transition hover:bg-white/10 hover:text-white sm:px-3"
              >
                <Layers className="h-3 w-3 text-[#D9BC84]" />
                <span>Undangan</span>
              </Link>
              <Link
                to="/galeri-contoh"
                className={`font-jakarta inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition sm:px-3 ${
                  sheet === 'galeri-contoh'
                    ? 'bg-[#C9A96E] text-[#1E2421] shadow-xs'
                    : 'text-[#E5DFD2] hover:bg-white/10 hover:text-white'
                }`}
              >
                <FolderUp className="h-3 w-3" />
                <span>Galeri</span>
              </Link>
              <Link
                to="/photobooth-contoh"
                className={`font-jakarta inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition sm:px-3 ${
                  sheet === 'fotobooth-momenta'
                    ? 'bg-[#C9A96E] text-[#1E2421] shadow-xs'
                    : 'text-[#E5DFD2] hover:bg-white/10 hover:text-white'
                }`}
              >
                <Camera className="h-3 w-3" />
                <span>Photobooth</span>
              </Link>
            </nav>
          </div>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setShowVideoModal(true)}
              className="font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C9A96E]/70 bg-[#C9A96E]/15 px-3 py-1.5 text-[11px] font-semibold text-[#F3E4C6] transition hover:bg-[#C9A96E] hover:text-[#1E2421]"
            >
              <Play className="h-3 w-3 fill-current" />
              <span className="hidden sm:inline">Video Penjelasan</span>
              <span className="sm:hidden">Video</span>
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-emerald-700"
              title={`Pesan khusus Add-on ke WA ${DEFAULT_ADMIN_WA_DISPLAY}`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Pesan WA ({DEFAULT_ADMIN_WA_DISPLAY})</span>
              <span className="md:hidden">WA</span>
            </a>
            <a
              href={appHref}
              target="_blank"
              rel="noreferrer"
              title="Buka penuh di tab baru"
              className="font-jakarta inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-white/85 transition hover:bg-white/15 hover:text-white"
            >
              <ExternalLink className="h-3 w-3" />
              <span className="hidden lg:inline">Layar Penuh</span>
            </a>
          </div>
        </div>
      </header>

      {/* Embedded Same-Origin Interactive Sheet App */}
      <main className="relative flex-1 bg-[#F5F3F9]">
        <iframe
          key={sheet}
          src={appHref}
          title={meta.pageTitle}
          allow="camera *; microphone *; autoplay *; clipboard-write; fullscreen"
          className="h-full w-full border-0"
        />
      </main>

      {/* Video Penjelasan Modal */}
      {showVideoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setShowVideoModal(false)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[#C9A96E]/50 bg-[#1E2421] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-[#F6EFE2]">
              <span className="font-cormorant text-xl font-bold text-[#FAF6EE]">
                {meta.videoHeading}
              </span>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="cursor-pointer rounded-full p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              {videoEmbed.type === 'video' ? (
                <video src={videoEmbed.src} controls autoPlay className="h-full w-full" />
              ) : (
                <iframe
                  src={videoEmbed.src}
                  title={meta.videoHeading}
                  allow="autoplay; fullscreen"
                  className="h-full w-full border-0"
                />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs text-white/80">
              <a
                href={meta.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#DFC38D]"
              >
                Buka video di tab baru (Google Drive)
              </a>
              <div className="flex items-center gap-2">
                <Link
                  to="/pesan"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#C9A96E] px-3.5 py-1.5 font-bold text-[#1E2421] hover:bg-[#DEC087]"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Pesan Sekarang
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WA {DEFAULT_ADMIN_WA_DISPLAY}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
