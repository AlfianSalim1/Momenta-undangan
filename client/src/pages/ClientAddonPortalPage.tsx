import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  Check,
  Copy,
  ExternalLink,
  Film,
  FolderUp,
  Lock,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { api } from '../utils/api';
import { buildInvitationUrl } from '../utils/assets';
import {
  buildAddonPortalUrl,
  buildAddonSpecialWaUrl,
  createFallbackPortalInvitation,
  DEFAULT_ADMIN_WA_DISPLAY,
  extractQueryParam,
  isValidClientLunasToken,
  SAMPLE_VIDEO_LOVESTORY_URL,
  toEmbedVideoUrl,
  type AddonPortalMode,
} from '../utils/orderSync';
import { getThemePreset } from '../data/themePresets';
import { MomentaLogo } from '../components/MomentaLogo';
import { VirtualPhotoboothWidget } from '../components/VirtualPhotoboothWidget';
import type { BrandSettings, InvitationData } from '../types';

interface ClientAddonPortalPageProps {
  mode: AddonPortalMode;
}

const MODE_META: Record<
  AddonPortalMode,
  {
    badge: string;
    title: string;
    subtitle: string;
    price: number;
    addonName: string;
  }
> = {
  photobooth: {
    badge: 'Link Khusus Pengantin • Add-on +Rp 50.000',
    title: 'Virtual Photobooth Studio',
    subtitle:
      'Bingkai foto digital eksklusif khusus pengantin & tamu. Bagikan link ini atau pasang QR Code di meja resepsi agar tamu bisa langsung selfie & simpan fotonya!',
    price: 50000,
    addonName: 'Virtual Photobooth',
  },
  galeri: {
    badge: 'Link Khusus Pengantin • Add-on +Rp 50.000',
    title: 'Galeri Drive Foto dari HP Tamu',
    subtitle:
      'Kumpulkan seluruh foto & video momen candid dari HP para tamu langsung ke folder Google Drive pribadi pengantin tanpa mengurangi kualitas asli.',
    price: 50000,
    addonName: 'Galeri Drive Foto dari HP Tamu',
  },
  video: {
    badge: 'Link Khusus Pengantin • Add-on +Rp 35.000',
    title: 'Video Love Story Premiere',
    subtitle:
      'Halaman pemutaran khusus video kisah cinta pengantin berkualitas HD yang terpisah & elegan untuk dibagikan kepada keluarga maupun sahabat.',
    price: 35000,
    addonName: 'Video Love Story',
  },
};

export const ClientAddonPortalPage: React.FC<ClientAddonPortalPageProps> = ({ mode }) => {
  const { slug: routeSlug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();

  const slug = extractQueryParam(searchParams, 'id') || routeSlug || 'nadia-rafi';
  const aksesToken = extractQueryParam(searchParams, 'akses');
  const judulParam = extractQueryParam(searchParams, 'judul');

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const meta = MODE_META[mode];

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    api
      .getInvitation(slug)
      .then((res) => {
        if (!active) return;
        setInvitation(res.invitation);
        setSettings(res.settings);
        document.title = `${meta.title} — ${res.invitation.coupleTitle} | ${res.settings.shortName}`;
      })
      .catch(async () => {
        if (!active) return;
        if (slug && isValidClientLunasToken(slug, aksesToken)) {
          const fallbackSettings = await api.getSettings().catch(() => null);
          if (!active) return;
          const fallbackInv = createFallbackPortalInvitation(slug, judulParam);
          fallbackInv.enableVirtualPhotobooth = mode === 'photobooth';
          fallbackInv.enableGuestDrive = mode === 'galeri';
          fallbackInv.enableVideoLoveStory = mode === 'video';
          setInvitation(fallbackInv);
          if (fallbackSettings) setSettings(fallbackSettings);
          document.title = `${meta.title} — ${fallbackInv.coupleTitle}`;
        } else {
          setNotFound(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, aksesToken, judulParam, mode, meta.title]);

  const theme = useMemo(() => getThemePreset(invitation?.themeId), [invitation?.themeId]);

  const isAuthorized = useMemo(() => {
    if (!invitation) return false;
    if (invitation.isDemo) return true;
    if (isValidClientLunasToken(invitation.slug, aksesToken)) return true;
    const paid = invitation.paymentStatus === 'Lunas' || invitation.paymentStatus === 'Selesai';
    if (!paid) return false;
    if (mode === 'photobooth') return Boolean(invitation.enableVirtualPhotobooth);
    if (mode === 'galeri') return Boolean(invitation.enableGuestDrive);
    return Boolean(invitation.enableVideoLoveStory);
  }, [invitation, aksesToken, mode]);

  const shareUrl = useMemo(
    () => (invitation ? buildAddonPortalUrl(invitation.slug, mode, !invitation.isDemo) : ''),
    [invitation, mode]
  );

  const specialWaHref = useMemo(
    () =>
      buildAddonSpecialWaUrl({
        addonName: meta.addonName,
        addonPrice: meta.price,
        coupleTitle: invitation?.coupleTitle,
        slug: invitation?.slug || slug,
        adminWa: settings?.whatsappNumber,
      }),
    [meta.addonName, meta.price, invitation, slug, settings?.whatsappNumber]
  );

  const handleCopyPortalLink = () => {
    if (!shareUrl) return;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#1E2421] text-[#F6EFE2]">
        <MomentaLogo variant="cream" className="h-16 w-auto animate-pulse" />
        <p className="font-jakarta mt-3 text-xs uppercase tracking-[0.2em] text-[#D9BC84]">
          Memuat {meta.title}...
        </p>
      </div>
    );
  }

  if (notFound || !invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] px-6 text-center text-[#1E2421]">
        <MomentaLogo variant="dark" className="h-16 w-auto" />
        <h1 className="font-cormorant mt-5 text-3xl font-bold">Link Add-on Tidak Ditemukan</h1>
        <p className="font-jakarta mt-2 max-w-md text-sm text-[#5C625E]">
          Pastikan Anda membuka link khusus pengantin yang dikirim resmi oleh Admin Momenta Photobooth.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={specialWaHref}
            target="_blank"
            rel="noreferrer"
            className="font-jakarta inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            Hubungi WA {DEFAULT_ADMIN_WA_DISPLAY}
          </a>
          <Link
            to="/katalog"
            className="font-jakarta inline-flex items-center gap-2 rounded-full border border-[#D4CCB8] bg-white px-5 py-2.5 text-sm font-semibold text-[#1E2421] hover:bg-[#FAF8F4]"
          >
            <ArrowLeft className="h-4 w-4" />
            Katalog Momenta
          </Link>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] px-4 py-12 text-center text-[#1E2421]">
        <div className="w-full max-w-md rounded-3xl border border-[#DFD7C8] bg-white p-8 shadow-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1E2421] text-[#D9BC84]">
            <Lock className="h-7 w-7" />
          </div>
          <p className="font-jakarta mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8E6F3A]">
            {meta.badge}
          </p>
          <h1 className="font-cormorant mt-1 text-3xl font-bold">
            Portal {meta.addonName} Belum Aktif
          </h1>
          <p className="font-jakarta mt-2.5 text-sm leading-relaxed text-[#5C625E]">
            Link khusus pengantin <strong>{meta.addonName}</strong> untuk{' '}
            <strong>{invitation.coupleTitle}</strong> akan aktif otomatis setelah aktivasi add-on &amp; konfirmasi pembayaran <strong>Lunas</strong> oleh Admin Momenta Photobooth.
          </p>

          <a
            href={specialWaHref}
            target="_blank"
            rel="noreferrer"
            className="font-jakarta mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            Pesan &amp; Aktifkan via WA ({DEFAULT_ADMIN_WA_DISPLAY})
          </a>
          <Link
            to={`/u/${invitation.slug}`}
            className="font-jakarta mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-5 py-2.5 text-xs font-semibold text-[#1E2421] hover:bg-white"
          >
            Buka Halaman Undangan
          </Link>
        </div>
      </div>
    );
  }

  const videoUrl = invitation.videoLoveStoryUrl || SAMPLE_VIDEO_LOVESTORY_URL;
  const videoEmbed = toEmbedVideoUrl(videoUrl);

  return (
    <div
      className="flex min-h-screen flex-col text-white"
      style={{
        background: `linear-gradient(160deg, ${theme.secondaryBg} 0%, #141715 100%)`,
      }}
    >
      {/* Top Luxury Navigation Bar */}
      <header className="border-b border-white/10 bg-black/25 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <MomentaLogo variant="cream" className="h-9 w-auto" />
            <div className="hidden sm:block">
              <p className="font-cormorant text-lg font-bold leading-none text-[#FAF6EE]">
                {settings?.shortName || 'Momenta Photobooth'}
              </p>
              <p className="font-jakarta mt-0.5 text-[10px] uppercase tracking-[0.2em] text-[#D9BC84]">
                Link Khusus Pengantin
              </p>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyPortalLink}
              className="font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedLink ? 'Link Tersalin!' : 'Salin Link Ini'}
            </button>
            <a
              href={buildInvitationUrl(invitation.slug)}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full bg-[#DFC38D] px-3.5 py-1.5 text-xs font-bold text-[#1E2421] transition hover:bg-[#EDD6A8]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Lihat Undangan
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        {/* Couple Banner */}
        <div className="text-center">
          <span className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-[#DFC38D]/50 bg-[#DFC38D]/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2DCAD]">
            <Sparkles className="h-3.5 w-3.5" />
            {invitation.isDemo ? `Demo ${meta.badge}` : meta.badge}
          </span>
          <h1
            className="mt-3 text-[36px] leading-tight sm:text-[48px]"
            style={{ fontFamily: theme.displayFont, color: theme.accentCream }}
          >
            {invitation.coupleTitle}
          </h1>
          {invitation.eventDateDisplay && (
            <p className="font-jakarta mt-1 text-sm text-white/75">{invitation.eventDateDisplay}</p>
          )}
          <p className="font-jakarta mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/85">
            {meta.subtitle}
          </p>
        </div>

        {/* MODE 1: VIRTUAL PHOTOBOOTH */}
        {mode === 'photobooth' && (
          <div className="-mt-6">
            <VirtualPhotoboothWidget
              coupleTitle={invitation.coupleTitle}
              eventDate={invitation.eventDateDisplay || 'Special Moment'}
              primaryColor={theme.primaryBg}
              accentColor={theme.accentCream}
              displayFont={theme.displayFont}
              brandName={settings?.shortName || 'Momenta Photobooth'}
            />
          </div>
        )}

        {/* MODE 2: GALERI DRIVE FOTO TAMU */}
        {mode === 'galeri' && (
          <section className="mx-auto mt-8 max-w-2xl rounded-3xl border border-white/20 bg-white/10 p-6 text-center shadow-2xl backdrop-blur-md sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DFC38D] text-[#1E2421] shadow-lg">
              <FolderUp className="h-8 w-8" />
            </div>
            <h2 className="font-cormorant mt-4 text-3xl font-bold text-[#FAF6EE]">
              Unggah Foto &amp; Video Kenangan Acara
            </h2>
            <p className="font-jakarta mt-2 text-sm leading-relaxed text-white/85">
              Punya foto selfie atau momen seru selama acara <strong>{invitation.coupleTitle}</strong>?
              Unggah langsung dari HP Anda ke folder Google Drive resmi acara agar tersimpan dalam resolusi asli!
            </p>

            <a
              href={invitation.guestDriveUrl || 'https://drive.google.com'}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta mt-6 inline-flex items-center gap-2 rounded-full bg-[#DFC38D] px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-[#1E2421] shadow-xl transition hover:scale-[1.03] hover:bg-[#EDD6A8]"
            >
              <FolderUp className="h-4 w-4" />
              Buka &amp; Unggah ke Google Drive
            </a>

            <div className="mt-8 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Buka Folder Drive',
                  desc: 'Tekan tombol di atas untuk langsung masuk ke album acara pengantin.',
                },
                {
                  step: '02',
                  title: 'Pilih Foto / Video',
                  desc: 'Tekan tombol "+ Baru" / Upload di Google Drive dan pilih dari galeri HP.',
                },
                {
                  step: '03',
                  title: 'Tersimpan Resolusi HD',
                  desc: 'Semua foto otomatis terkumpul rapi untuk dikenang pengantin selamanya.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/15 bg-black/25 p-4"
                >
                  <span className="font-jakarta text-xs font-bold text-[#DFC38D]">
                    LANGKAH {item.step}
                  </span>
                  <h3 className="font-jakarta mt-1 text-sm font-bold text-white">{item.title}</h3>
                  <p className="font-jakarta mt-1 text-xs leading-relaxed text-white/75">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* MODE 3: VIDEO LOVE STORY */}
        {mode === 'video' && (
          <section className="mx-auto mt-8 max-w-3xl">
            <div className="overflow-hidden rounded-3xl border border-[#DFC38D]/40 bg-black shadow-2xl">
              <div className="aspect-video w-full">
                {videoEmbed.type === 'video' ? (
                  <video src={videoEmbed.src} controls className="h-full w-full" />
                ) : (
                  <iframe
                    src={videoEmbed.src}
                    title={`Video Love Story ${invitation.coupleTitle}`}
                    allow="autoplay; fullscreen"
                    className="h-full w-full border-0"
                  />
                )}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <a
                href={videoUrl}
                target="_blank"
                rel="noreferrer"
                className="font-jakarta inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Film className="h-4 w-4 text-[#DFC38D]" />
                Buka Video di Layar Penuh
              </a>
            </div>
          </section>
        )}

        {/* Special WhatsApp Admin +62 857-0856-1320 Action Card */}
        <section className="mx-auto mt-10 max-w-2xl rounded-2xl border border-[#DFC38D]/35 bg-black/30 p-5 text-center backdrop-blur-xs sm:p-6">
          <div className="flex items-center justify-center gap-2 text-[#DFC38D]">
            {mode === 'photobooth' ? (
              <Camera className="h-4 w-4" />
            ) : mode === 'galeri' ? (
              <FolderUp className="h-4 w-4" />
            ) : (
              <Film className="h-4 w-4" />
            )}
            <span className="font-jakarta text-xs font-bold uppercase tracking-[0.16em]">
              Layanan Khusus Pengantin • Momenta Photobooth
            </span>
          </div>
          <p className="font-jakarta mt-2 text-xs leading-relaxed text-white/80">
            Ingin pesan / aktivasi link khusus <strong>{meta.addonName}</strong> untuk acara Anda, atau request custom bingkai &amp; revisi? Langsung kirim pesan khusus ke WhatsApp Admin kami:
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={specialWaHref}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Kirim Pesan Khusus ke WA ({DEFAULT_ADMIN_WA_DISPLAY})
            </a>
            <Link
              to="/pesan"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              Pesan Undangan &amp; Add-on
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-white/60">
        <p className="font-jakarta">
          © {new Date().getFullYear()} {settings?.brandName || 'Momenta Photobooth & Videobooth'} — Link Khusus Pengantin
        </p>
      </footer>
    </div>
  );
};
