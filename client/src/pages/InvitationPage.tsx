import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gift,
  Instagram,
  Mail,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Play,
  Square,
  User,
} from 'lucide-react';
import { api } from '../utils/api';
import { assetUrl } from '../utils/assets';
import { extractQueryParam, resolveAdminWaNumber } from '../utils/orderSync';
import { getThemePreset } from '../data/themePresets';
import { WeddingAudioController } from '../utils/weddingAudio';
import { ThemeDivider } from '../components/ThemeDivider';
import { MotionReveal } from '../components/MotionReveal';
import { MomentaLogo } from '../components/MomentaLogo';
import { LightboxModal } from '../components/LightboxModal';
import { FloatingParticles } from '../components/FloatingParticles';
import type { BrandSettings, InvitationData, RsvpEntry } from '../types';

const DoveOrnament: React.FC<{ style?: 'dove' | 'ribbon' | 'crescent' }> = ({ style = 'dove' }) => {
  if (style === 'crescent') {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
        <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
      </svg>
    );
  }
  if (style === 'ribbon') {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
        <path d="M12 2l2.4 7.4h7.6l-6.15 4.47 2.35 7.43L12 16.84 5.8 21.3l2.35-7.43L2 9.4h7.6L12 2z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 512 512" className="h-7 w-7 fill-current" aria-hidden="true">
      <path d="M459.37 151.716c.325 4.548.325 9.097.325 13.645 0 138.72-105.583 298.558-298.558 298.558-59.452 0-114.68-17.219-161.137-47.106 8.447.974 16.568 1.299 25.34 1.299 49.055 0 94.213-16.568 130.274-44.832-46.132-.975-84.792-31.188-98.112-72.772 6.498.974 12.995 1.624 19.818 1.624 9.421 0 18.843-1.3 27.614-3.573-48.081-9.747-84.143-51.98-84.143-102.985v-1.299c13.969 7.797 30.214 12.67 47.431 13.319-28.264-18.843-46.781-51.005-46.781-87.391 0-19.492 5.197-37.36 14.294-52.954 51.655 63.675 129.3 105.258 216.365 109.807-1.624-7.797-2.599-15.918-2.599-24.04 0-57.828 46.782-104.934 104.934-104.934 30.213 0 57.502 12.67 76.67 33.137 23.715-4.548 46.456-13.32 66.599-25.34-7.798 24.366-24.366 44.833-46.132 57.827 21.117-2.273 41.584-8.122 60.426-16.243-14.292 20.791-32.161 39.308-52.628 54.253z" />
    </svg>
  );
};

function formatIndonesianTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Baru saja';
  const months = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month} pukul ${hh}.${mm}`;
}

function getCountdownParts(targetIso: string) {
  const target = new Date(targetIso).getTime();
  const diff = Math.max(0, target - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function buildGoogleCalendarUrl(inv: InvitationData) {
  const start = new Date(inv.eventIsoDate);
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const loc = inv.events[0]?.address || '';
  const title = `${inv.coverSubtitleTop} ${inv.coupleTitle}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    title
  )}&dates=${fmt(start)}/${fmt(end)}&location=${encodeURIComponent(loc)}&details=${encodeURIComponent(
    inv.eventIntroText
  )}`;
}

export const InvitationPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const guestParam =
    extractQueryParam(searchParams, 'to') ||
    extractQueryParam(searchParams, 'dear') ||
    extractQueryParam(searchParams, 'kepada') ||
    '';
  const guestDisplay = guestParam || 'Tamu Undangan';

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [isOpened, setIsOpened] = useState(false);
  const [zooming, setZooming] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [carouselOffset, setCarouselOffset] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [visibleWishCount, setVisibleWishCount] = useState(5);
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);

  // RSVP Form state
  const [rsvpName, setRsvpName] = useState(guestParam);
  const [rsvpAttendance, setRsvpAttendance] = useState<'' | 'Hadir' | 'Tidak Hadir'>('');
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [submittingRsvp, setSubmittingRsvp] = useState(false);
  const [rsvpFeedback, setRsvpFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const audioRef = useRef<WeddingAudioController | null>(null);
  const coupleSectionRef = useRef<HTMLElement | null>(null);

  const theme = useMemo(() => getThemePreset(invitation?.themeId), [invitation?.themeId]);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    setIsOpened(false);
    setZooming(false);
    window.scrollTo(0, 0);

    api
      .getInvitation(slug)
      .then((res) => {
        const art = getThemePreset(res.invitation.themeId).illustration;
        setSlideIdx(0);
        setInvitation(art ? { ...res.invitation, coverSlides: [art], gallery: [] } : res.invitation);
        setRsvps(res.rsvps);
        setSettings(res.settings);
        setCountdown(getCountdownParts(res.invitation.eventIsoDate));
        document.title = `${res.invitation.coverSubtitleTop} ${res.invitation.coupleTitle} — ${res.settings.shortName}`;

        audioRef.current?.destroy();
        audioRef.current = new WeddingAudioController(
          assetUrl(res.invitation.musicUrl ||
            (res.invitation.eventType === 'wedding' && res.invitation.musicPreset === 'romantic-piano'
              ? '/penjaga-hati.mp3' : '')),
          res.invitation.musicPreset || 'romantic-piano'
        );
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));

    return () => {
      audioRef.current?.destroy();
      audioRef.current = null;
      document.body.classList.remove('scroll-locked');
    };
  }, [slug]);

  useEffect(() => {
    if (!loading && invitation && !isOpened) {
      document.body.classList.add('scroll-locked');
    } else {
      document.body.classList.remove('scroll-locked');
    }
    return () => document.body.classList.remove('scroll-locked');
  }, [loading, invitation, isOpened]);

  useEffect(() => {
    if (!invitation?.coverSlides?.length || invitation.coverSlides.length <= 1) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % invitation.coverSlides.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [invitation?.coverSlides]);

  useEffect(() => {
    if (!invitation?.eventIsoDate) return;
    const tick = () => setCountdown(getCountdownParts(invitation.eventIsoDate));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [invitation?.eventIsoDate]);

  useEffect(() => {
    if (!invitation?.gallery?.length || invitation.gallery.length < 2) return;
    const id = window.setInterval(() => {
      setCarouselOffset((prev) => (prev + 1) % invitation.gallery.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [invitation?.gallery]);

  useEffect(() => {
    if (!zooming) return;
    // Also release the overlay when animations are disabled by the browser.
    const timeout = window.setTimeout(() => setZooming(false), 900);
    return () => window.clearTimeout(timeout);
  }, [zooming]);

  const handleOpenInvitation = () => {
    if (isOpened) return;
    setIsOpened(true);
    document.body.classList.remove('scroll-locked');
    if (audioRef.current) {
      void audioRef.current.play();
      setIsPlaying(true);
    }
    if (theme.illustration) {
      setZooming(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      window.scrollTo({ top: 0, behavior: 'instant' });
      coupleSectionRef.current?.focus({ preventScroll: true });
      return;
    }
    window.setTimeout(() => {
      coupleSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleToggleMusic = () => {
    if (!audioRef.current) return;
    const next = audioRef.current.toggle();
    setIsPlaying(next);
  };

  const handleCopyAccount = (accNumber: string) => {
    navigator.clipboard?.writeText(accNumber).catch(() => {});
    setCopiedAccount(accNumber);
    window.setTimeout(() => setCopiedAccount(null), 2200);
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitation) return;
    if (!rsvpName.trim()) {
      setRsvpFeedback({ type: 'err', text: 'Mohon isi Nama Lengkap terlebih dahulu.' });
      return;
    }
    if (!rsvpAttendance) {
      setRsvpFeedback({ type: 'err', text: 'Mohon pilih Status Kehadiran Anda.' });
      return;
    }
    setSubmittingRsvp(true);
    setRsvpFeedback(null);
    try {
      const created = await api.submitRsvp(invitation.slug, {
        name: rsvpName.trim(),
        attendance: rsvpAttendance,
        message: rsvpMessage.trim(),
      });
      setRsvps((prev) => [created, ...prev]);
      setRsvpMessage('');
      setRsvpFeedback({
        type: 'ok',
        text: 'Terima kasih! Konfirmasi kehadiran & doa restu Anda telah tersimpan.',
      });
    } catch (err) {
      setRsvpFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengirim konfirmasi.',
      });
    } finally {
      setSubmittingRsvp(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#1E2421] text-[#F3EDE1]">
        <MomentaLogo variant="cream" className="h-20 w-auto animate-pulse" />
        <p className="font-jakarta mt-4 text-sm tracking-widest uppercase">Memuat Undangan...</p>
      </div>
    );
  }

  if (notFound || !invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center text-[#3C3C3C]">
        <MomentaLogo variant="dark" className="h-20 w-auto" />
        <h1 className="font-fraunces mt-6 text-3xl font-semibold">Undangan Tidak Ditemukan</h1>
        <p className="font-poppins mt-2 max-w-md text-sm text-neutral-500">
          Link undangan yang Anda buka belum terdaftar atau sudah dipindahkan.
        </p>
        <Link
          to="/katalog"
          className="font-poppins mt-6 inline-flex items-center gap-2 rounded-full bg-[#353535] px-6 py-2.5 text-sm font-medium text-white hover:bg-black"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog Momenta
        </Link>
      </div>
    );
  }

  const gallery = invitation.gallery || [];
  const showGallery = !theme.illustration && gallery.length > 0;
  const coverSlides = invitation.coverSlides?.length
    ? invitation.coverSlides
    : ['/images/couple-floral-cover.jpg'];

  // Clean invitation: Add-ons (Virtual Photobooth, Galeri Drive Tamu, Video Love Story)
  // are provided exclusively through dedicated standalone couple links, NOT injected here.
  const showLoveStorySection =
    Boolean(invitation.enableLoveStory) && Boolean(invitation.loveStory?.length);
  const showGiftSection = Boolean(invitation.enableGift) && Boolean(invitation.gifts?.length);

  const fitCover = !showGallery && !theme.illustration && coverSlides.length === 1 && theme.layoutVariant === 'classic-arch';
  const pairedCover = fitCover && invitation.coverLayout === 'paired-portraits'
    && invitation.person1.photo && invitation.person2?.photo;
  const carouselPhotos = showGallery
    ? [0, 1, 2].map((i) => gallery[(carouselOffset + i) % gallery.length])
    : [];
  const closingParagraphParts = invitation.closingBody.split('{guestName}');

  const isLightCoverWatercolor =
    invitation.themeId === 'birthday-blush' ||
    invitation.themeId === 'birthday-gold' ||
    invitation.themeId === 'khitan-sky';

  const coupleInitials = invitation.coupleTitle
    .split(/&|\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join(' & ');

  const isEditorial = theme.layoutVariant === 'editorial-frame';
  const isPolaroid = theme.layoutVariant === 'minimal-polaroid';
  const isHalo = theme.layoutVariant === 'ethereal-halo';
  const isFestive = theme.layoutVariant === 'festive-scallop';
  const isIslamic = theme.layoutVariant === 'islamic-dome';

  const headingStyle: React.CSSProperties = {
    fontFamily: theme.displayFont,
    fontStyle: theme.displayItalic ? 'italic' : 'normal',
    textTransform: theme.displayUppercase ? 'uppercase' : 'none',
    letterSpacing: theme.displayUppercase ? '0.07em' : undefined,
    color: theme.sectionHeadingColor,
  };

  const renderPersonPortrait = (photoUrl: string, name: string, idx: number) => {
    const src = assetUrl(photoUrl || '/images/couple-kebaya-1.jpg');

    if (theme.portraitShape === 'editorial-rect') {
      return (
        <div className="relative -mt-16 mb-7 h-[310px] w-[240px] sm:h-[360px] sm:w-[280px]">
          <div
            className="pointer-events-none absolute -inset-2.5 border"
            style={{ borderColor: `${theme.accentCream}85` }}
          />
          <div className="h-full w-full overflow-hidden border border-white/25 bg-black/20 shadow-2xl">
            <img
              src={src}
              alt={name}
              className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
            />
          </div>
        </div>
      );
    }

    if (theme.portraitShape === 'polaroid') {
      return (
        <div
          className={`-mt-16 mb-7 w-[250px] rounded-[4px] bg-[#FFFDF9] p-3 pb-10 shadow-[0_20px_42px_rgba(0,0,0,0.34)] transition-transform duration-500 hover:rotate-0 sm:w-[290px] ${
            idx % 2 === 0 ? '-rotate-2' : 'rotate-2'
          }`}
        >
          <div className="aspect-[4/4.6] w-full overflow-hidden bg-neutral-200">
            <img src={src} alt={name} className="h-full w-full object-cover object-top" />
          </div>
          <p
            className="mt-3 text-center text-[24px] leading-none"
            style={{ fontFamily: theme.scriptFont, color: theme.secondaryBg }}
          >
            {name}
          </p>
        </div>
      );
    }

    if (theme.portraitShape === 'halo-circle') {
      return (
        <div className="relative -mt-16 mb-7 flex h-[265px] w-[265px] items-center justify-center sm:h-[305px] sm:w-[305px]">
          <div
            className="motion-halo-cw pointer-events-none absolute inset-0 rounded-full border-2 border-dashed opacity-70"
            style={{ borderColor: theme.accentCream }}
          />
          <div
            className="motion-halo-ccw pointer-events-none absolute inset-3 rounded-full border opacity-45"
            style={{ borderColor: theme.accentCream }}
          />
          <div className="h-[220px] w-[220px] overflow-hidden rounded-full border-2 border-white/85 shadow-2xl sm:h-[255px] sm:w-[255px]">
            <img src={src} alt={name} className="h-full w-full object-cover object-top" />
          </div>
        </div>
      );
    }

    if (theme.portraitShape === 'scallop-arch') {
      return (
        <div className="motion-festive-bob -mt-16 mb-6 w-[245px] rounded-t-full rounded-b-[28px] border-4 border-white/85 bg-white/15 p-2 shadow-2xl sm:w-[285px]">
          <div className="h-[275px] w-full overflow-hidden rounded-t-full rounded-b-[20px] sm:h-[320px]">
            <img src={src} alt={name} className="h-full w-full object-cover object-top" />
          </div>
        </div>
      );
    }

    if (theme.portraitShape === 'dome-arch') {
      return (
        <div className="relative -mt-16 mb-7 h-[300px] w-[245px] sm:h-[350px] sm:w-[285px]">
          <div
            className="h-full w-full overflow-hidden border-2 shadow-2xl"
            style={{
              borderColor: `${theme.accentCream}BB`,
              borderRadius: '140px 140px 18px 18px',
            }}
          >
            <img src={src} alt={name} className="h-full w-full object-cover object-top" />
          </div>
          <div
            className="pointer-events-none absolute -inset-2 border border-dashed opacity-55"
            style={{
              borderColor: theme.accentCream,
              borderRadius: '148px 148px 22px 22px',
            }}
          />
        </div>
      );
    }

    // Default classic-arch oval
    return (
      <div className="-mt-20 mb-6 h-[290px] w-[235px] overflow-hidden rounded-[250px] border-2 border-[#F3EDE1]/85 shadow-xl sm:h-[340px] sm:w-[275px]">
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
          style={pairedCover && idx === 1 ? { objectPosition: '50% 32%' } : undefined}
        />
      </div>
    );
  };

  const renderGalleryTile = (imgUrl: string, idx: number) => {
    if (theme.galleryShape === 'polaroid-frame') {
      return (
        <button
          key={`${imgUrl}-${idx}`}
          type="button"
          onClick={() => setLightboxIdx(idx)}
          className={`group cursor-pointer rounded-[4px] bg-[#FFFDF9] p-2 pb-7 shadow-xl transition-all duration-500 hover:z-10 hover:rotate-0 hover:scale-[1.03] focus:outline-none sm:p-2.5 sm:pb-9 ${
            idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
          }`}
        >
          <div className="aspect-[4/5] w-full overflow-hidden bg-neutral-200">
            <img
              src={assetUrl(imgUrl)}
              alt={`Foto Galeri ${idx + 1}`}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </button>
      );
    }

    if (theme.galleryShape === 'sharp-editorial') {
      return (
        <button
          key={`${imgUrl}-${idx}`}
          type="button"
          onClick={() => setLightboxIdx(idx)}
          className="group relative aspect-[4/5] cursor-pointer overflow-hidden border bg-black/20 p-1.5 shadow-xl transition duration-500 hover:scale-[1.02] focus:outline-none"
          style={{ borderColor: `${theme.accentCream}55` }}
        >
          <div className="h-full w-full overflow-hidden">
            <img
              src={assetUrl(imgUrl)}
              alt={`Foto Galeri ${idx + 1}`}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        </button>
      );
    }

    if (theme.galleryShape === 'soft-arch') {
      return (
        <button
          key={`${imgUrl}-${idx}`}
          type="button"
          onClick={() => setLightboxIdx(idx)}
          className="group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-t-[130px] rounded-b-[14px] border border-white/30 bg-black/15 shadow-lg transition duration-500 hover:-translate-y-1 focus:outline-none"
        >
          <img
            src={assetUrl(imgUrl)}
            alt={`Foto Galeri ${idx + 1}`}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
        </button>
      );
    }

    if (theme.galleryShape === 'tilted-scrapbook') {
      return (
        <button
          key={`${imgUrl}-${idx}`}
          type="button"
          onClick={() => setLightboxIdx(idx)}
          className={`group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-[22px] border-[3px] border-white/85 bg-black/15 shadow-xl transition duration-500 hover:rotate-0 hover:scale-[1.03] focus:outline-none ${
            idx % 2 === 0 ? '-rotate-2' : 'rotate-2'
          }`}
        >
          <img
            src={assetUrl(imgUrl)}
            alt={`Foto Galeri ${idx + 1}`}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        </button>
      );
    }

    if (theme.galleryShape === 'framed-tile') {
      return (
        <button
          key={`${imgUrl}-${idx}`}
          type="button"
          onClick={() => setLightboxIdx(idx)}
          className="group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-t-[44px] rounded-b-[12px] border-2 bg-black/15 shadow-xl transition duration-500 hover:scale-[1.02] focus:outline-none"
          style={{ borderColor: `${theme.accentCream}75` }}
        >
          <img
            src={assetUrl(imgUrl)}
            alt={`Foto Galeri ${idx + 1}`}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        </button>
      );
    }

    return (
      <button
        key={`${imgUrl}-${idx}`}
        type="button"
        onClick={() => setLightboxIdx(idx)}
        className="group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-[12px] bg-black/15 shadow-lg focus:outline-none focus:ring-2 focus:ring-[#F3EDE1]"
      >
        <img
          src={assetUrl(imgUrl)}
          alt={`Foto Galeri ${idx + 1}`}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15" />
      </button>
    );
  };

  const openButton = (
    <button
      type="button"
      disabled={zooming}
      onClick={handleOpenInvitation}
      className={`${theme.illustration ? "max-w-full justify-center" : "mt-7"} inline-flex cursor-pointer items-center gap-2.5 px-8 py-3 text-[14px] font-bold uppercase tracking-[0.12em] shadow-[0_12px_30px_rgba(0,0,0,0.28)] transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] ${
        isEditorial ? 'motion-sheen rounded-none border border-white/25' : 'rounded-full'
      }`}
      style={{
        backgroundColor: theme.buttonBg,
        color: theme.buttonText,
      }}
    >
      <Mail className="h-4 w-4" />
      Buka Undangan
    </button>
  );

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden"
      style={{
        fontFamily: theme.bodyFont,
        backgroundColor: theme.primaryBg,
        color: theme.sectionTextColor,
      }}
    >
      {/* Ambient particle motion tailored per theme */}
      <FloatingParticles effect={theme.particleEffect} />

      {/* Discreet back-to-catalog pill ONLY on demo invitations */}
      {invitation.isDemo && (
        <Link
          to="/katalog"
          className="font-poppins fixed left-3 top-3 z-40 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3.5 py-1.5 text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-black/70"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Katalog Tema
        </Link>
      )}

      {/* Floating circular white music button */}
      {isOpened && (
        <button
          type="button"
          onClick={handleToggleMusic}
          aria-label={isPlaying ? 'Hentikan Musik' : 'Putar Musik'}
          title={isPlaying ? 'Hentikan Musik' : 'Putar Musik'}
          className="fixed bottom-12 right-5 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#5D6B5D] shadow-[0_6px_20px_rgba(0,0,0,0.28)] transition hover:scale-105 active:scale-95"
        >
          {isPlaying ? (
            <Square className="h-3.5 w-3.5 fill-current" />
          ) : (
            <Play className="ml-0.5 h-4 w-4 fill-current" />
          )}
        </button>
      )}

      {/* ============================================================
          SECTION 1: FULL-BLEED 100vh COVER SCREEN (6 DISTINCT LAYOUTS!)
         ============================================================ */}
      {(!theme.illustration || !isOpened || zooming) && (
      <section
        aria-hidden={zooming || undefined}
        onAnimationEnd={(event) => {
          if (event.animationName === 'invitation-cover-zoom') setZooming(false);
        }}
        className={`flex w-full flex-col items-center overflow-x-hidden px-5 text-center ${
          theme.illustration
            ? 'illustrated-cover overflow-hidden pt-12'
            : pairedCover ? 'paired-cover' : 'relative min-h-screen justify-center overflow-hidden py-20'
        } ${zooming ? 'illustrated-cover-opening' : 'relative'}`}
        style={theme.illustration ? { backgroundColor: theme.primaryBg } : undefined}
      >
        {/* Background Slideshow with Ken Burns / Soft Backdrop per Theme */}
        {!isPolaroid && !theme.illustration ? (
          <>
            {fitCover && (
              <img src={assetUrl(coverSlides[0])} alt="" aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl" />
            )}
            {pairedCover && invitation.person2 ? (
              <div className="paired-portraits">
                {[invitation.person2, invitation.person1].map((person, index) => (
                  <img key={index} src={assetUrl(person.photo)} alt={person.name} />
                ))}
              </div>
            ) : coverSlides.map((src, idx) => (
              <img
                key={`${src}-${idx}`}
                src={assetUrl(src)}
                alt={invitation.coupleTitle}
                className={`absolute inset-0 h-full w-full object-center transition-opacity duration-1000 ${fitCover ? "object-contain" : "object-cover"} ${
                  !fitCover && theme.motionStyle === 'botanical-bloom' ? 'motion-kenburns' : ''
                } ${isHalo ? 'scale-110 opacity-40 blur-[4px]' : ''}`}
                style={{
                  opacity: idx === slideIdx ? (isHalo ? 0.38 : 1) : 0,
                  filter: theme.coverGrayscale ? 'grayscale(100%)' : 'none',
                }}
              />
            ))}
            <div className="absolute inset-0" style={{ background: theme.coverOverlay }} />
          </>
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 25%, ${theme.primaryBg} 0%, ${theme.secondaryBg} 100%)`,
            }}
          />
        )}

        {/* LAYOUT-SPECIFIC COVER DECORATIVE FRAMES */}
        {isEditorial && (
          <div
            className="pointer-events-none absolute inset-4 z-10 border sm:inset-8"
            style={{ borderColor: `${theme.accentCream}80` }}
          >
            <div
              className="absolute inset-2 border"
              style={{ borderColor: `${theme.accentCream}35` }}
            />
          </div>
        )}

        {theme.layoutVariant === 'classic-arch' && !theme.illustration && !pairedCover && (
          <div
            className="pointer-events-none absolute inset-x-5 bottom-16 top-8 z-10 mx-auto max-w-[680px] rounded-t-[340px] rounded-b-[28px] border"
            style={{ borderColor: `${theme.accentCream}55` }}
          />
        )}

        {isIslamic && (
          <svg
            viewBox="0 0 600 840"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-4 z-10 mx-auto h-[calc(100%-32px)] w-[calc(100%-32px)] max-w-[680px]"
          >
            <path
              d="M28,815 L28,255 C28,145 170,78 300,20 C430,78 572,145 572,255 L572,815 Z"
              fill="none"
              stroke={isLightCoverWatercolor ? theme.primaryBg : theme.accentCream}
              strokeWidth="2.5"
              opacity="0.65"
            />
            <path
              d="M42,800 L42,262 C42,158 178,94 300,40 C422,94 558,158 558,262 L558,800 Z"
              fill="none"
              stroke={isLightCoverWatercolor ? theme.primaryBg : theme.accentCream}
              strokeWidth="1.2"
              strokeDasharray="6 6"
              opacity="0.48"
            />
          </svg>
        )}

        {/* Cover Content Container with Per-Theme Entrance Motion */}
        <div
          className={`relative z-20 mx-auto flex max-w-[780px] flex-col items-center ${theme.illustration ? "illustrated-content" : "my-auto shrink-0"} reveal-${theme.motionStyle}`}
        >
          {/* Editorial Monogram Crest */}
          {isEditorial && !theme.illustration && (
            <div
              className="mb-5 flex h-16 w-16 items-center justify-center border text-sm font-semibold tracking-[0.2em] backdrop-blur-xs"
              style={{
                fontFamily: theme.displayFont,
                borderColor: `${theme.accentCream}AA`,
                color: theme.accentCream,
                backgroundColor: 'rgba(0,0,0,0.32)',
              }}
            >
              {coupleInitials || 'M'}
            </div>
          )}

          {/* Islamic Hanging Swaying Crescent */}
          {isIslamic && (
            <div className="motion-lantern mb-3 flex flex-col items-center">
              <span
                className="h-8 w-[1.5px] opacity-65"
                style={{ backgroundColor: theme.coverHeadingColor }}
              />
              <div style={{ color: theme.coverHeadingColor }}>
                <DoveOrnament style="crescent" />
              </div>
            </div>
          )}

          {/* Festive Top Ribbon Pill */}
          {isFestive ? (
            <div className="motion-festive-bob mb-3 rounded-full bg-white/85 px-5 py-1.5 shadow-md backdrop-blur-xs">
              <p
                className="text-[16px] font-semibold sm:text-[19px]"
                style={{
                  fontFamily: theme.displayFont,
                  color: theme.coverHeadingColor,
                }}
              >
                ✦ {invitation.coverSubtitleTop} ✦
              </p>
            </div>
          ) : (
            <p
              className={
                isEditorial || isPolaroid || isHalo
                  ? 'text-[28px] leading-none sm:text-[34px]'
                  : 'text-[22px] font-bold tracking-wide sm:text-[26px]'
              }
              style={{
                fontFamily:
                  isEditorial || isPolaroid || isHalo ? theme.scriptFont : theme.displayFont,
                color: isEditorial ? theme.coverTaglineColor : theme.coverHeadingColor,
                textShadow: theme.coverTextShadow,
              }}
            >
              {invitation.coverSubtitleTop}
            </p>
          )}

          {!theme.illustration && invitation.coverSubtitleTagline && !isPolaroid && !isFestive && (
            <p
              className="mt-1.5 text-[15px] font-medium tracking-wide sm:text-[18px]"
              style={{
                color: theme.coverTaglineColor,
                textShadow: isLightCoverWatercolor ? 'none' : '0 1px 8px rgba(0,0,0,0.45)',
              }}
            >
              {invitation.coverSubtitleTagline}
            </p>
          )}

          {theme.illustration && !isHalo && (
            <img src={assetUrl(theme.illustration)} alt={theme.name}
              className="my-5 aspect-[4/5] w-[min(58vw,30vh,290px)] border-2 border-white/70 object-cover shadow-xl"
              style={{borderRadius: isEditorial ? '8px' : '50% 50% 12% 12%'}} />
          )}

          {/* ETHEREAL HALO: Rotating Celestial Double-Ring Portrait Medallion */}
          {isHalo && (
            <div className="relative my-5 flex h-[220px] w-[220px] items-center justify-center sm:h-[260px] sm:w-[260px]">
              <div
                className="motion-ethereal-glow pointer-events-none absolute -inset-4 rounded-full blur-2xl"
                style={{ backgroundColor: `${theme.accentCream}30` }}
              />
              <div
                className="motion-halo-cw pointer-events-none absolute inset-0 rounded-full border-2 border-dashed opacity-75"
                style={{ borderColor: theme.accentCream }}
              />
              <div
                className="motion-halo-ccw pointer-events-none absolute inset-2.5 rounded-full border opacity-50"
                style={{ borderColor: theme.accentCream }}
              />
              <div className="h-[184px] w-[184px] overflow-hidden rounded-full border-2 border-white/85 shadow-2xl sm:h-[218px] sm:w-[218px]">
                <img
                  src={assetUrl(coverSlides[slideIdx])}
                  alt={invitation.coupleTitle}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          )}

          {/* MINIMAL POLAROID: Floating White Polaroid Stack on Cover */}
          {isPolaroid && (
            <div className="motion-polaroid-float my-5 w-[240px] rounded-[5px] bg-[#FFFDF9] p-3 pb-8 shadow-[0_24px_48px_rgba(0,0,0,0.42)] sm:w-[285px]">
              <div className="aspect-[4/4.6] w-full overflow-hidden bg-neutral-200">
                <img
                  src={assetUrl(coverSlides[slideIdx])}
                  alt={invitation.coupleTitle}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <p
                className="mt-3 text-[22px] leading-none"
                style={{ fontFamily: theme.scriptFont, color: theme.secondaryBg }}
              >
                {invitation.eventDateDisplay}
              </p>
            </div>
          )}

          {/* FESTIVE SCALLOP: Framed Arch Photo Card on Cover */}
          {isFestive && (
            <div className="my-4 w-[220px] rounded-t-full rounded-b-[26px] border-4 border-white/90 bg-white/75 p-2 shadow-xl backdrop-blur-xs sm:w-[255px]">
              <div className="aspect-[4/4.2] w-full overflow-hidden rounded-t-full rounded-b-[18px]">
                <img
                  src={assetUrl(coverSlides[slideIdx])}
                  alt={invitation.coupleTitle}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          )}

          {/* Main Couple / Event Title */}
          <h1
            className={`mt-2 leading-[1.12] ${
              isEditorial
                ? 'text-[36px] tracking-[0.1em] sm:text-[56px]'
                : 'text-[42px] sm:text-[58px]'
            } ${theme.displayUppercase ? 'uppercase' : ''}`}
            style={{
              fontFamily: theme.displayFont,
              fontStyle: theme.displayItalic ? 'italic' : 'normal',
              color: theme.coverHeadingColor,
              textShadow: theme.coverTextShadow,
            }}
          >
            {invitation.coupleTitle}
          </h1>

          {/* Date flanked by animated horizontal lines */}
          {!isPolaroid && (
            <div className="mt-3 flex w-full max-w-[380px] items-center justify-center gap-3">
              <span
                className="motion-draw-line h-[1px] flex-1 opacity-75"
                style={{ backgroundColor: theme.coverDateColor }}
              />
              <span
                className={`whitespace-nowrap font-medium ${
                  isEditorial
                    ? 'text-[13px] uppercase tracking-[0.2em] sm:text-[15px]'
                    : 'text-[17px] sm:text-[19px]'
                }`}
                style={{
                  color: theme.coverDateColor,
                  textShadow: theme.coverTextShadow,
                }}
              >
                {invitation.eventDateDisplay}
              </span>
              <span
                className="motion-draw-line h-[1px] flex-1 opacity-75"
                style={{ backgroundColor: theme.coverDateColor }}
              />
            </div>
          )}

          {/* Guest Name block */}
          <div className="mt-5">
            <p
              className={
                isEditorial
                  ? 'text-[12px] font-semibold uppercase tracking-[0.24em]'
                  : 'text-[17px] font-medium sm:text-[18px]'
              }
              style={{
                color: isLightCoverWatercolor ? theme.coverTaglineColor : '#FFFFFF',
                textShadow: isLightCoverWatercolor ? 'none' : '0 1px 8px rgba(0,0,0,0.45)',
              }}
            >
              Kepada Yth.
            </p>
            {guestParam && (
              <p
                className="mt-1 text-[22px] font-semibold sm:text-[26px]"
                style={{
                  color: isLightCoverWatercolor ? theme.coverHeadingColor : '#FFFFFF',
                  textShadow: isLightCoverWatercolor ? 'none' : '0 2px 10px rgba(0,0,0,0.55)',
                }}
              >
                {guestParam}
              </p>
            )}
          </div>

          {!theme.illustration && openButton}
        </div>

        {theme.illustration ? (
          <div className="illustrated-actions">{openButton}</div>
        ) : !pairedCover && (
          <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 right-0 z-20">
            <ThemeDivider
              styleType={theme.dividerStyle}
              color={theme.waveColor}
              accentColor={theme.accentCream}
            />
          </div>
        )}
      </section>
      )}

      {/* ============================================================
          SECTION 2: KEDUA MEMPELAI / PROFILE (#couple)
         ============================================================ */}
      <section
        id="couple"
        ref={coupleSectionRef}
        tabIndex={-1}
        className={`relative z-10 px-5 pb-20 pt-14 text-center outline-none sm:px-10 sm:pb-24 sm:pt-16 ${theme.illustration && isOpened ? "illustrated-profile" : ""}`}
        style={{ backgroundColor: theme.primaryBg }}
      >
        <div className="mx-auto max-w-[1080px]">
          <MotionReveal motion={theme.motionStyle}>
            {theme.illustration && (
              <img src={assetUrl(theme.illustration)} alt={invitation.coupleTitle}
                className="mx-auto mb-7 aspect-[4/5] w-[min(60vw,32vh,280px)] rounded-t-full rounded-b-2xl border-2 border-white/70 object-cover shadow-xl" />
            )}
            <h2 className="text-[36px] leading-tight sm:text-[52px]" style={headingStyle}>
              {invitation.introHeading}
            </h2>
            <p className="mx-auto mt-3 max-w-[780px] text-[17px] leading-[1.65] text-white/95 sm:text-[19px]">
              {invitation.introQuote}
            </p>
          </MotionReveal>

          <div
            className={`grid ${theme.illustration ? "mt-10 gap-6" : "mt-24 gap-20"} ${
              invitation.person2
                ? 'grid-cols-1 md:grid-cols-2 md:gap-12'
                : 'mx-auto max-w-[480px] grid-cols-1'
            }`}
          >
            {[invitation.person1, invitation.person2]
              .filter((p): p is NonNullable<typeof p> => Boolean(p))
              .map((person, idx) => (
                <MotionReveal
                  key={`${person.name}-${idx}`}
                  motion={theme.motionStyle}
                  delayMs={idx * 140}
                  alternate={idx % 2 === 1}
                >
                  <div
                    className={`relative flex flex-col items-center px-6 pb-10 pt-4 text-center ${
                      isEditorial
                        ? 'rounded-none'
                        : isFestive
                        ? 'rounded-[32px]'
                        : 'rounded-[25px]'
                    }`}
                    style={{
                      backgroundColor: isEditorial
                        ? 'rgba(255, 255, 255, 0.03)'
                        : 'rgba(255, 255, 255, 0.04)',
                      border: isEditorial ? `1px solid ${theme.coupleCardBorder}` : undefined,
                      borderTop: !isEditorial ? `1px solid ${theme.coupleCardBorder}` : undefined,
                      borderBottom: !isEditorial
                        ? `2px solid ${theme.coupleCardBorder}`
                        : undefined,
                      boxShadow: theme.coupleCardGlow,
                    }}
                  >
                    {!theme.illustration && renderPersonPortrait(person.photo, person.name, idx)}

                    <div className="flex w-full items-center gap-4">
                      <span className="h-[1px] flex-1 bg-white/65" />
                      <h3 className="text-[26px] leading-tight sm:text-[32px]" style={headingStyle}>
                        {person.name}
                      </h3>
                      <span className="h-[1px] flex-1 bg-white/65" />
                    </div>

                    <p className="mt-4 text-[17px] font-medium text-white/95">{person.roleLabel}</p>
                    <p className="mt-1 whitespace-pre-line text-[17px] leading-[1.55] text-white/90">
                      {person.parents}
                    </p>

                    {person.instagram && (
                      <a
                        href={`https://instagram.com/${person.instagram.replace(/^@/, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Instagram ${person.name}`}
                        className="mt-5 inline-flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:scale-110 hover:bg-white/15"
                      >
                        <Instagram className="h-6 w-6 stroke-[1.75]" />
                      </a>
                    )}
                  </div>
                </MotionReveal>
              ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: CAROUSEL + COUNTDOWN + AKAD & RESEPSI
         ============================================================ */}
      <section className="relative z-10 overflow-hidden px-4 pb-20 pt-14 text-center sm:px-8 sm:pb-24">
        <img
          src={assetUrl(coverSlides[0])}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-105 object-cover blur-[6px] grayscale"
        />
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 mx-auto max-w-[980px]">
          {showGallery && (
          <MotionReveal motion={theme.motionStyle}>
            <div className="relative mb-8 flex items-center justify-center">
              <button
                type="button"
                onClick={() =>
                  setCarouselOffset((prev) => (prev - 1 + gallery.length) % gallery.length)
                }
                aria-label="Geser kiri"
                className="hidden cursor-pointer rounded-full bg-black/35 p-2 text-white transition hover:bg-black/60 sm:mr-3 sm:inline-flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="grid w-full grid-cols-3 gap-3 sm:gap-6">
                {carouselPhotos.map((photo, idx) => (
                  <div
                    key={`${photo}-${idx}`}
                    onClick={() => setLightboxIdx((carouselOffset + idx) % gallery.length)}
                    className={`aspect-square cursor-pointer overflow-hidden shadow-xl transition-transform duration-500 hover:scale-[1.04] ${
                      isEditorial
                        ? 'rounded-none border p-1'
                        : isPolaroid
                        ? `rounded-[4px] bg-[#FFFDF9] p-1.5 pb-4 ${
                            idx === 0 ? '-rotate-2' : idx === 2 ? 'rotate-2' : ''
                          }`
                        : isIslamic
                        ? 'rounded-t-full rounded-b-xl border-2 border-white/80'
                        : 'rounded-full border-2 border-white/85'
                    }`}
                    style={isEditorial ? { borderColor: `${theme.accentCream}88` } : undefined}
                  >
                    <img
                      src={assetUrl(photo)}
                      alt={`Moment ${idx + 1}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCarouselOffset((prev) => (prev + 1) % gallery.length)}
                aria-label="Geser kanan"
                className="hidden cursor-pointer rounded-full bg-black/35 p-2 text-white transition hover:bg-black/60 sm:ml-3 sm:inline-flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </MotionReveal>

          )}
          {/* Translucent Frosted Countdown + Events Container */}
          <MotionReveal motion={theme.motionStyle} delayMs={100}>
            <div
              className={`mx-auto px-5 py-10 shadow-2xl backdrop-blur-md sm:px-12 sm:py-14 ${
                isEditorial
                  ? 'rounded-none border'
                  : isFestive
                  ? 'rounded-[32px] border border-white/30'
                  : 'rounded-[18px]'
              }`}
              style={{
                backgroundColor: theme.eventPanelBg,
                borderColor: isEditorial ? `${theme.accentCream}55` : undefined,
              }}
            >
              <p className="mx-auto max-w-[680px] text-[17px] leading-[1.6] text-white sm:text-[19px]">
                {invitation.eventIntroText}
              </p>

              {/* 4-Tile Countdown Timer */}
              <div className="mx-auto mt-7 grid max-w-[760px] grid-cols-4 gap-2.5 sm:gap-5">
                {[
                  { value: countdown.days, label: 'Days' },
                  { value: countdown.hours, label: 'Hours' },
                  { value: countdown.minutes, label: 'Minutes' },
                  { value: countdown.seconds, label: 'Seconds' },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className={`flex flex-col items-center justify-center py-4 shadow-md sm:py-5 ${
                      isEditorial
                        ? 'rounded-none border'
                        : isHalo
                        ? 'rounded-full border border-white/25'
                        : isFestive
                        ? 'rounded-2xl border-2 border-white/40'
                        : 'rounded-[12px]'
                    }`}
                    style={{
                      backgroundColor: theme.countdownTileBg,
                      color: theme.countdownTileText,
                      borderColor: isEditorial ? `${theme.accentCream}55` : undefined,
                    }}
                  >
                    <span
                      className="text-[26px] leading-none sm:text-[36px]"
                      style={{ fontFamily: theme.displayFont }}
                    >
                      {unit.value}
                    </span>
                    <span className="mt-1.5 text-[11px] font-semibold uppercase tracking-wider sm:text-[13px]">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Event Schedule Blocks */}
              <div className="mt-12 space-y-12">
                {invitation.events.map((ev, idx) => (
                  <MotionReveal
                    key={`${ev.title}-${idx}`}
                    motion={theme.motionStyle}
                    delayMs={idx * 100}
                    alternate={idx % 2 === 1}
                  >
                    <div className="flex flex-col items-center">
                      <h3 className="text-[32px] leading-tight sm:text-[42px]" style={headingStyle}>
                        {ev.title}
                      </h3>

                      <p className="mt-3 text-[18px] font-medium text-white sm:text-[20px]">
                        {ev.date}
                      </p>
                      <p className="mt-1 text-[18px] font-medium text-white sm:text-[20px]">
                        {ev.time}
                      </p>

                      <div
                        className={`my-4 flex h-11 w-11 items-center justify-center shadow-md ${
                          isEditorial ? 'rotate-45 rounded-none border' : 'rounded-full'
                        }`}
                        style={{
                          backgroundColor: theme.countdownTileBg,
                          color: theme.countdownTileText,
                          borderColor: isEditorial ? `${theme.accentCream}80` : undefined,
                        }}
                      >
                        <MapPin className={`h-5 w-5 ${isEditorial ? '-rotate-45' : ''}`} />
                      </div>

                      <p className="text-[18px] font-bold uppercase tracking-wide text-white sm:text-[20px]">
                        {ev.venueName}
                      </p>
                      <p className="mt-1 max-w-[560px] text-[16px] leading-relaxed text-white/90 sm:text-[18px]">
                        {ev.address}
                      </p>

                      {ev.mapsUrl && (
                        <a
                          href={ev.mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className={`mt-5 inline-flex items-center gap-2.5 px-7 py-2.5 text-[14px] font-bold uppercase tracking-[0.1em] shadow-lg transition hover:scale-[1.03] ${
                            isEditorial ? 'motion-sheen rounded-none' : 'rounded-full'
                          }`}
                          style={{
                            backgroundColor: theme.buttonBg,
                            color: theme.buttonText,
                          }}
                        >
                          <MapIcon className="h-4 w-4" />
                          Kunjungi Lokasi
                        </a>
                      )}
                    </div>
                  </MotionReveal>
                ))}
              </div>

              <div className="mt-10 border-t border-white/15 pt-6">
                <a
                  href={buildGoogleCalendarUrl(invitation)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-[15px] font-medium text-white/85 underline-offset-4 transition hover:text-white hover:underline"
                >
                  <CalendarPlus className="h-4 w-4" />
                  Simpan Pengingat ke Google Calendar
                </a>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: LOVE STORY + GALLERY + QUOTE + GIFT + RSVP
          (Pure Invitation — Add-ons live in dedicated Link Khusus Pengantin!)
         ============================================================ */}
      <section
        className="relative z-10 px-4 pb-14 pt-16 text-center sm:px-10"
        style={{ backgroundColor: theme.primaryBg }}
      >
        <div className="mx-auto max-w-[1000px]">
          {showLoveStorySection && invitation.loveStory && (
            <div className="mx-auto mb-16 max-w-[820px]">
              <MotionReveal motion={theme.motionStyle}>
                <div className="relative mb-10 flex flex-col items-center">
                  <span
                    className="relative z-20 text-[24px] text-white/95 sm:text-[28px]"
                    style={{ fontFamily: theme.scriptFont }}
                  >
                    Our Story
                  </span>
                  <h2
                    className="relative z-10 -mt-1 text-[36px] leading-tight sm:text-[50px]"
                    style={headingStyle}
                  >
                    Kisah Cinta Kami
                  </h2>
                </div>
              </MotionReveal>

              <div className="relative mx-auto space-y-6 text-left before:absolute before:bottom-3 before:left-5 before:top-3 before:w-[1.5px] before:bg-white/30 sm:before:left-1/2 sm:before:-translate-x-1/2">
                {invitation.loveStory.map((milestone, idx) => (
                  <MotionReveal
                    key={`${milestone.year}-${idx}`}
                    motion={theme.motionStyle}
                    delayMs={idx * 100}
                    alternate={idx % 2 === 1}
                    className={`relative flex flex-col pl-12 sm:w-1/2 sm:pl-0 ${
                      idx % 2 === 0
                        ? 'sm:pr-10 sm:text-right'
                        : 'sm:ml-auto sm:pl-10 sm:text-left'
                    }`}
                  >
                    <span
                      className={`absolute left-[13px] top-5 h-3.5 w-3.5 rounded-full border-2 border-white shadow sm:top-6 ${
                        idx % 2 === 0 ? 'sm:left-auto sm:-right-[7px]' : 'sm:-left-[7px]'
                      }`}
                      style={{ backgroundColor: theme.accentCream }}
                    />
                    <div
                      className={`border border-white/20 bg-black/15 p-5 shadow-lg backdrop-blur-xs ${
                        isEditorial ? 'rounded-none' : 'rounded-[18px]'
                      }`}
                    >
                      <span
                        className="inline-block rounded-full px-3 py-0.5 text-[12px] font-bold tracking-wider"
                        style={{
                          backgroundColor: theme.hadirBadgeBg,
                          color: theme.hadirBadgeText,
                        }}
                      >
                        {milestone.year}
                      </span>
                      <h3 className="mt-2.5 text-[22px] leading-snug sm:text-[26px]" style={headingStyle}>
                        {milestone.title}
                      </h3>
                      <p className="mt-1.5 text-[16px] leading-relaxed text-white/90 sm:text-[17px]">
                        {milestone.story}
                      </p>
                    </div>
                  </MotionReveal>
                ))}
              </div>
            </div>
          )}

          {showGallery && <>
          <MotionReveal motion={theme.motionStyle}>
            <div className="relative mb-10 flex flex-col items-center">
              <span
                className="relative z-20 text-[24px] text-white/95 sm:text-[28px]"
                style={{ fontFamily: theme.scriptFont }}
              >
                Our Moment
              </span>
              <h2
                className="relative z-10 -mt-1 text-[36px] leading-tight sm:text-[50px]"
                style={headingStyle}
              >
                {invitation.eventType === 'wedding' ? 'Wedding Gallery' : 'Event Gallery'}
              </h2>
            </div>
          </MotionReveal>

          <MotionReveal motion={theme.motionStyle} delayMs={80}>
            <div className="grid grid-cols-2 gap-4 sm:gap-7">
              {gallery.map((imgUrl, idx) => renderGalleryTile(imgUrl, idx))}
            </div>
          </MotionReveal>

          </>}
          {/* SECTION 5: QUOTE WITH ORNAMENT DIVIDER */}
          <MotionReveal motion={theme.motionStyle} delayMs={80}>
            <div className="mx-auto mt-16 max-w-[820px] px-2">
              <div className="flex items-center gap-5 text-white">
                <span className="h-[1px] flex-1 bg-white/75" />
                <DoveOrnament style={theme.ornamentStyle} />
                <span className="h-[1px] flex-1 bg-white/75" />
              </div>

              <p className="mt-7 text-[17px] leading-[1.7] text-white/95 sm:text-[19px]">
                {invitation.verseText}
              </p>

              <div className="mt-7 flex items-center gap-5">
                <span className="h-[1px] flex-1 bg-white/75" />
                <span className="text-[16px] font-semibold tracking-wide text-white sm:text-[18px]">
                  {invitation.verseRef}
                </span>
                <span className="h-[1px] flex-1 bg-white/75" />
              </div>
            </div>
          </MotionReveal>

          {/* OPTIONAL: AMPLOP DIGITAL / WEDDING GIFT */}
          {showGiftSection && invitation.gifts && (
            <MotionReveal motion={theme.motionStyle} delayMs={80}>
              <div
                className={`mx-auto mt-16 max-w-[780px] border border-white/20 bg-black/10 px-6 py-9 ${
                  isEditorial ? 'rounded-none' : 'rounded-[20px]'
                }`}
              >
                <div className="flex items-center justify-center gap-2 text-[#F3EDE1]">
                  <Gift className="h-6 w-6" />
                  <h3 className="text-[30px] sm:text-[36px]" style={headingStyle}>
                    Wedding Gift
                  </h3>
                </div>
                <p className="mt-2 text-[16px] text-white/90">
                  Doa restu Anda merupakan karunia terindah bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat mengirimkan kado secara cashless melalui rekening berikut:
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {invitation.gifts.map((g, idx) => (
                    <div
                      key={`${g.accountNumber}-${idx}`}
                      className={`flex flex-col items-center px-5 py-5 text-center shadow-md ${
                        isEditorial ? 'rounded-none' : 'rounded-[14px]'
                      }`}
                      style={{
                        backgroundColor: theme.rsvpInputBg,
                        color: theme.rsvpInputText,
                      }}
                    >
                      <span className="font-poppins text-xs font-bold uppercase tracking-widest opacity-70">
                        {g.bank}
                      </span>
                      <span className="font-poppins mt-2 text-xl font-bold tracking-wider">
                        {g.accountNumber}
                      </span>
                      <span className="font-poppins mt-1 text-sm opacity-85">
                        a.n. {g.accountHolder}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyAccount(g.accountNumber)}
                        className="font-poppins mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition"
                        style={{
                          backgroundColor: theme.primaryBg,
                          color: '#FFFFFF',
                        }}
                      >
                        {copiedAccount === g.accountNumber ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Tersalin!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Salin No. Rekening
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </MotionReveal>
          )}

          {/* SECTION 6: RSVP FORM & PERSISTENT WISHES FEED */}
          <MotionReveal motion={theme.motionStyle} delayMs={80}>
            <div className="mx-auto mt-16 max-w-[780px] pb-6 text-left">
              <div className="text-center">
                <h2 className="text-[40px] leading-tight sm:text-[52px]" style={headingStyle}>
                  RSVP
                </h2>
                <p className="mt-2 text-[17px] text-white/95 sm:text-[19px]">
                  Kirim Pesan Konfirmasi dan Reservasi Kehadiran.
                </p>
              </div>

              <form onSubmit={handleSubmitRsvp} className="mt-8 space-y-5">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-[16px] font-medium text-white">
                    <span>Nama Lengkap</span>
                    <span className="text-red-400">*</span>
                    <span className="text-[14px] text-white/55">({rsvpName.length}/100)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Masukkan nama lengkap Anda"
                    className={`w-full px-4 py-3.5 text-[16px] outline-none ring-2 ring-transparent transition focus:ring-white/60 ${
                      isEditorial ? 'rounded-none' : 'rounded-[8px]'
                    }`}
                    style={{
                      backgroundColor: theme.rsvpInputBg,
                      color: theme.rsvpInputText,
                    }}
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-[16px] font-medium text-white">
                    <span>Status Kehadiran</span>
                    <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={rsvpAttendance}
                    onChange={(e) =>
                      setRsvpAttendance(e.target.value as '' | 'Hadir' | 'Tidak Hadir')
                    }
                    className={`w-full cursor-pointer px-4 py-3.5 text-[16px] outline-none ring-2 ring-transparent transition focus:ring-white/60 ${
                      isEditorial ? 'rounded-none' : 'rounded-[8px]'
                    }`}
                    style={{
                      backgroundColor: theme.rsvpInputBg,
                      color: theme.rsvpInputText,
                    }}
                  >
                    <option value="">Pilih status kehadiran</option>
                    <option value="Hadir">Hadir</option>
                    <option value="Tidak Hadir">Tidak Hadir</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-[16px] font-medium text-white">
                    <span>Ucapan/Pesan</span>
                    <span className="text-[14px] text-white/55">({rsvpMessage.length}/500)</span>
                  </label>
                  <textarea
                    rows={4}
                    maxLength={500}
                    value={rsvpMessage}
                    onChange={(e) => setRsvpMessage(e.target.value)}
                    placeholder="Berikan Ucapan Dan Doa Restu"
                    className={`w-full resize-y px-4 py-3.5 text-[16px] outline-none ring-2 ring-transparent transition focus:ring-white/60 ${
                      isEditorial ? 'rounded-none' : 'rounded-[8px]'
                    }`}
                    style={{
                      backgroundColor: theme.rsvpInputBg,
                      color: theme.rsvpInputText,
                    }}
                  />
                </div>

                {rsvpFeedback && (
                  <div
                    className={`rounded-[8px] px-4 py-2.5 text-[15px] font-medium ${
                      rsvpFeedback.type === 'ok'
                        ? 'bg-emerald-950/45 text-[#F3EDE1]'
                        : 'bg-red-950/55 text-red-100'
                    }`}
                  >
                    {rsvpFeedback.text}
                  </div>
                )}

                <div className="flex justify-center pt-2">
                  <button
                    type="submit"
                    disabled={submittingRsvp}
                    className={`cursor-pointer px-10 py-3 text-[16px] font-bold uppercase tracking-wider shadow-lg transition hover:scale-[1.03] disabled:opacity-60 ${
                      isEditorial ? 'motion-sheen rounded-none' : 'rounded-full'
                    }`}
                    style={{
                      backgroundColor: theme.rsvpButtonBg,
                      color: theme.rsvpButtonText,
                    }}
                  >
                    {submittingRsvp ? 'Mengirim...' : 'Konfirmasi'}
                  </button>
                </div>
              </form>

              <div className="mt-10">
                {rsvps.length === 0 ? (
                  <p className="py-6 text-center text-[16px] text-white/75">
                    Jadilah yang pertama mengirimkan ucapan &amp; doa restu!
                  </p>
                ) : (
                  <>
                    <div className="wishes-scroll max-h-[420px] space-y-6 overflow-y-auto pr-2">
                      {rsvps.slice(0, visibleWishCount).map((wish) => (
                        <div key={wish.id} className="flex items-start gap-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#1A1A1A] shadow">
                            <User className="h-6 w-6 fill-current" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="text-[18px] font-bold text-white">{wish.name}</span>
                              {wish.attendance === 'Hadir' ? (
                                <span
                                  className="rounded-[5px] px-3 py-0.5 text-[13px] font-semibold"
                                  style={{
                                    backgroundColor: theme.hadirBadgeBg,
                                    color: theme.hadirBadgeText,
                                  }}
                                >
                                  Hadir
                                </span>
                              ) : (
                                <span className="text-[14px] text-white/80">Tidak Hadir</span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[13px] text-white/70">
                              {formatIndonesianTimestamp(wish.createdAt)}
                            </p>
                            {wish.message && (
                              <p className="mt-1.5 whitespace-pre-line text-[16px] leading-snug text-white/95">
                                {wish.message}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {rsvps.length > visibleWishCount && (
                      <div className="mt-6 text-center">
                        <button
                          type="button"
                          onClick={() => setVisibleWishCount((c) => c + 5)}
                          className="cursor-pointer rounded-full border border-white/40 px-6 py-2 text-[14px] font-medium text-white transition hover:bg-white/15"
                        >
                          Load More ({rsvps.length - visibleWishCount} lagi)
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* ============================================================
          SECTION 7: CLOSING / TERIMA KASIH FROSTED CARD
         ============================================================ */}
      <section className="relative z-10 flex min-h-[520px] items-center justify-center overflow-hidden px-4 py-16 text-center sm:px-8">
        <img
          src={assetUrl(coverSlides[0])}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center grayscale"
        />
        <div className="absolute inset-0 bg-black/25" />

        <MotionReveal motion={theme.motionStyle} className="relative z-10 mx-auto w-full max-w-[680px]">
          <div
            className={`px-6 py-12 backdrop-blur-md sm:px-12 sm:py-14 ${
              isEditorial ? 'rounded-none border' : 'rounded-[18px]'
            }`}
            style={{
              backgroundColor: theme.closingCardBg,
              boxShadow: theme.closingCardGlow,
              borderColor: isEditorial ? `${theme.accentCream}65` : undefined,
            }}
          >
            <div className="flex flex-col items-center">
              <span
                className="relative z-20 text-[24px] text-white sm:text-[28px]"
                style={{ fontFamily: theme.scriptFont }}
              >
                Terima Kasih
              </span>
              <h2
                className="relative z-10 -mt-1 text-[32px] leading-[1.15] sm:text-[44px]"
                style={{
                  ...headingStyle,
                  color: theme.closingHeadingColor,
                  textShadow: '0 2px 12px rgba(0,0,0,0.28)',
                }}
              >
                Atas Kehadiran
                <br />
                &amp; Doa Restunya
              </h2>
            </div>

            <p className="mt-6 text-[17px] leading-[1.65] text-white/95 sm:text-[19px]">
              {closingParagraphParts.length > 1 ? (
                <>
                  {closingParagraphParts[0]}
                  <strong className="font-bold text-white">{guestDisplay}</strong>
                  {closingParagraphParts.slice(1).join(guestDisplay)}
                </>
              ) : (
                invitation.closingBody
              )}
            </p>

            <p className="mt-6 text-[18px] font-medium text-white sm:text-[20px]">
              {invitation.closingSignOff}
            </p>
            <p className="mt-1.5 text-[28px] leading-tight sm:text-[34px]" style={headingStyle}>
              {invitation.coupleTitle}
            </p>

            <div className="mx-auto mt-7 flex max-w-[320px] items-center gap-4 text-white">
              <span className="h-[1px] flex-1 bg-white/80" />
              <DoveOrnament style={theme.ornamentStyle} />
              <span className="h-[1px] flex-1 bg-white/80" />
            </div>
          </div>
        </MotionReveal>
      </section>

      {/* ============================================================
          SECTION 8: FOOTER / MOMENTA PHOTOBOOTH BRAND CREDITS + LOGO
         ============================================================ */}
      <footer
        className="relative z-10 flex min-h-[240px] flex-col items-center justify-center px-6 py-12 text-center"
        style={{ backgroundColor: theme.primaryBg }}
      >
        <MomentaLogo
          variant={theme.logoVariant}
          className="h-[68px] w-auto sm:h-[78px]"
          alt={settings?.brandName || 'Momenta Photobooth & Videobooth'}
        />
        <p className="mt-4 text-[24px] leading-snug sm:text-[28px]" style={headingStyle}>
          {settings?.brandName || 'Momenta Photobooth & Videobooth'}
        </p>

        <div className="mt-5 flex items-center justify-center gap-6">
          <a
            href={`https://wa.me/${resolveAdminWaNumber(settings?.whatsappNumber)}`}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp Momenta Photobooth"
            className="text-white transition hover:scale-110 hover:opacity-85"
          >
            <MessageCircle className="h-7 w-7 stroke-[1.75]" />
          </a>
          <a
            href={`https://instagram.com/${(settings?.instagramHandle || 'momenta.photoboothh').replace(/^@/, '').replace(/^momentaphotobooth$/, 'momenta.photoboothh')}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram Momenta Photobooth"
            className="text-white transition hover:scale-110 hover:opacity-85"
          >
            <Instagram className="h-7 w-7 stroke-[1.75]" />
          </a>
        </div>
      </footer>

      {/* Lightbox Modal */}
      <LightboxModal
        images={gallery}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
};
