import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Film,
  FolderUp,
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
import { toEmbedVideoUrl } from '../utils/orderSync';
import { getThemePreset } from '../data/themePresets';
import { WeddingAudioController } from '../utils/weddingAudio';
import { MountainsWave } from '../components/MountainsWave';
import { MomentaLogo } from '../components/MomentaLogo';
import { LightboxModal } from '../components/LightboxModal';
import { FloatingParticles } from '../components/FloatingParticles';
import { VirtualPhotoboothWidget } from '../components/VirtualPhotoboothWidget';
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
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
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
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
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
  const windowSearch = new URLSearchParams(window.location.search);
  const guestParam =
    searchParams.get('to')?.trim() ||
    searchParams.get('dear')?.trim() ||
    searchParams.get('kepada')?.trim() ||
    windowSearch.get('to')?.trim() ||
    windowSearch.get('dear')?.trim() ||
    windowSearch.get('kepada')?.trim() ||
    '';
  const guestDisplay = guestParam || 'Tamu Undangan';

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [isOpened, setIsOpened] = useState(false);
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
  const [rsvpFeedback, setRsvpFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const audioRef = useRef<WeddingAudioController | null>(null);
  const coupleSectionRef = useRef<HTMLElement | null>(null);

  const theme = useMemo(() => getThemePreset(invitation?.themeId), [invitation?.themeId]);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    setIsOpened(false);
    window.scrollTo(0, 0);

    api
      .getInvitation(slug)
      .then((res) => {
        setInvitation(res.invitation);
        setRsvps(res.rsvps);
        setSettings(res.settings);
        setCountdown(getCountdownParts(res.invitation.eventIsoDate));
        document.title = `${res.invitation.coverSubtitleTop} ${res.invitation.coupleTitle} — ${res.settings.shortName}`;

        audioRef.current?.destroy();
        audioRef.current = new WeddingAudioController(
          assetUrl(res.invitation.musicUrl || ''),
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

  // Lock body scroll before opening invitation (exact einve.net/yuni-sury/ behavior!)
  useEffect(() => {
    if (!loading && invitation && !isOpened) {
      document.body.classList.add('scroll-locked');
    } else {
      document.body.classList.remove('scroll-locked');
    }
    return () => document.body.classList.remove('scroll-locked');
  }, [loading, invitation, isOpened]);

  // Cover background slideshow timer
  useEffect(() => {
    if (!invitation?.coverSlides?.length || invitation.coverSlides.length <= 1) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % invitation.coverSlides.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [invitation?.coverSlides]);

  // Live countdown timer
  useEffect(() => {
    if (!invitation?.eventIsoDate) return;
    const tick = () => setCountdown(getCountdownParts(invitation.eventIsoDate));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [invitation?.eventIsoDate]);

  // Subtle auto-advance for circular photo carousel
  useEffect(() => {
    if (!invitation?.gallery?.length || invitation.gallery.length < 2) return;
    const id = window.setInterval(() => {
      setCarouselOffset((prev) => (prev + 1) % invitation.gallery.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [invitation?.gallery]);

  const handleOpenInvitation = () => {
    setIsOpened(true);
    document.body.classList.remove('scroll-locked');
    if (audioRef.current) {
      void audioRef.current.play();
      setIsPlaying(true);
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
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#748274] text-[#F3EDE1]">
        <MomentaLogo variant="cream" className="h-20 w-auto animate-pulse" />
        <p className="font-barlow mt-4 text-lg tracking-wider">Memuat Undangan...</p>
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
          to="/"
          className="font-poppins mt-6 inline-flex items-center gap-2 rounded-full bg-[#353535] px-6 py-2.5 text-sm font-medium text-white hover:bg-black"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog Momenta
        </Link>
      </div>
    );
  }

  const gallery = invitation.gallery?.length
    ? invitation.gallery
    : ['/images/couple-kebaya-1.jpg', '/images/couple-kebaya-2.jpg'];
  const coverSlides = invitation.coverSlides?.length
    ? invitation.coverSlides
    : ['/images/couple-floral-cover.jpg'];

  // Flat 100k includes all core features; 3 optional paid add-ons are controlled by explicit flags
  const showGallerySection = true;
  const showInstagramLinks = true;
  const showCalendarLink = true;
  const showLoveStorySection =
    Boolean(invitation.enableLoveStory) && Boolean(invitation.loveStory?.length);
  const showGiftSection = Boolean(invitation.enableGift) && Boolean(invitation.gifts?.length);
  const videoLoveEmbed =
    invitation.enableVideoLoveStory && invitation.videoLoveStoryUrl
      ? toEmbedVideoUrl(invitation.videoLoveStoryUrl)
      : null;

  // Pick 3 circular carousel slides wrapping smoothly around gallery
  const carouselPhotos = [0, 1, 2].map((i) => gallery[(carouselOffset + i) % gallery.length]);

  const closingParagraphParts = invitation.closingBody.split('{guestName}');

  const isLightCoverWatercolor =
    invitation.themeId === 'birthday-blush' ||
    invitation.themeId === 'birthday-gold' ||
    invitation.themeId === 'khitan-sky';

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden"
      style={{
        fontFamily: theme.bodyFont,
        backgroundColor: theme.primaryBg,
        color: theme.sectionTextColor,
      }}
    >
      {/* Optional ambient particle overlay for Animasi / celebration themes */}
      <FloatingParticles effect={theme.particleEffect} />

      {/* Discreet back-to-catalog pill ONLY on demo invitations */}
      {invitation.isDemo && (
        <Link
          to="/"
          className="font-poppins fixed left-3 top-3 z-40 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3.5 py-1.5 text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-black/70"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Katalog Tema
        </Link>
      )}

      {/* Floating circular white music button (exact einve.net/yuni-sury/ right-side button!) */}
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
          SECTION 1: FULL-BLEED 100vh COVER SCREEN (with Scroll Lock)
         ============================================================ */}
      <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
        {/* Slideshow layers */}
        {coverSlides.map((src, idx) => (
          <img
            key={`${src}-${idx}`}
            src={assetUrl(src)}
            alt={invitation.coupleTitle}
            className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000"
            style={{
              opacity: idx === slideIdx ? 1 : 0,
              filter: theme.coverGrayscale ? 'grayscale(100%)' : 'none',
            }}
          />
        ))}

        {/* Theme overlay veil */}
        <div
          className="absolute inset-0"
          style={{ background: theme.coverOverlay }}
        />

        {/* Cover centered typography stack */}
        <div className="relative z-20 mx-auto flex max-w-[780px] flex-col items-center animate-fade-up">
          <p
            className="text-[20px] font-bold tracking-wide sm:text-[23px]"
            style={{
              fontFamily: theme.displayFont,
              color: theme.coverHeadingColor,
              textShadow: theme.coverTextShadow,
            }}
          >
            {invitation.coverSubtitleTop}
          </p>

          {invitation.coverSubtitleTagline && (
            <p
              className="mt-1 text-[17px] font-medium tracking-wide sm:text-[19px]"
              style={{
                color: theme.coverTaglineColor,
                textShadow: isLightCoverWatercolor ? 'none' : '0 1px 8px rgba(0,0,0,0.45)',
              }}
            >
              {invitation.coverSubtitleTagline}
            </p>
          )}

          <h1
            className="mt-1 text-[44px] leading-[1.12] sm:text-[58px]"
            style={{
              fontFamily: theme.displayFont,
              fontStyle: theme.displayItalic ? 'italic' : 'normal',
              color: theme.coverHeadingColor,
              textShadow: theme.coverTextShadow,
            }}
          >
            {invitation.coupleTitle}
          </h1>

          {/* Date flanked by horizontal lines */}
          <div className="mt-3 flex w-full max-w-[360px] items-center justify-center gap-3">
            <span
              className="h-[1px] flex-1 opacity-75"
              style={{ backgroundColor: theme.coverDateColor }}
            />
            <span
              className="whitespace-nowrap text-[17px] font-medium sm:text-[19px]"
              style={{
                color: theme.coverDateColor,
                textShadow: theme.coverTextShadow,
              }}
            >
              {invitation.eventDateDisplay}
            </span>
            <span
              className="h-[1px] flex-1 opacity-75"
              style={{ backgroundColor: theme.coverDateColor }}
            />
          </div>

          {/* Guest Name block */}
          <div className="mt-5">
            <p
              className="text-[17px] font-medium sm:text-[18px]"
              style={{
                color: isLightCoverWatercolor ? theme.coverTaglineColor : '#FFFFFF',
                textShadow: isLightCoverWatercolor ? 'none' : '0 1px 8px rgba(0,0,0,0.45)',
              }}
            >
              Kepada Yth.
            </p>
            {guestParam && (
              <p
                className="mt-0.5 text-[22px] font-semibold sm:text-[26px]"
                style={{
                  color: isLightCoverWatercolor ? theme.coverHeadingColor : '#FFFFFF',
                  textShadow: isLightCoverWatercolor ? 'none' : '0 2px 10px rgba(0,0,0,0.55)',
                }}
              >
                {guestParam}
              </p>
            )}
          </div>

          {/* Open Invitation Pill CTA */}
          <button
            type="button"
            onClick={handleOpenInvitation}
            className="mt-7 inline-flex cursor-pointer items-center gap-2.5 rounded-full px-7 py-3 text-[15px] font-bold uppercase tracking-[0.06em] shadow-[0_10px_28px_rgba(0,0,0,0.24)] transition-all duration-200 hover:scale-[1.03] active:scale-[0.98]"
            style={{
              backgroundColor: theme.buttonBg,
              color: theme.buttonText,
            }}
          >
            <Mail className="h-4 w-4" />
            Buka Undangan
          </button>
        </div>

        {/* Exact 3-layer Elementor Mountains Wave at Cover Bottom */}
        <div className="absolute bottom-0 left-0 right-0 z-20">
          <MountainsWave
            color={theme.waveColor}
            position="bottom"
            height={120}
            className="sm:!h-[150px]"
          />
        </div>
      </section>

      {/* ============================================================
          SECTION 2: KEDUA MEMPELAI / PROFILE (#couple)
         ============================================================ */}
      <section
        id="couple"
        ref={coupleSectionRef}
        className="relative z-10 px-5 pb-20 pt-14 text-center sm:px-10 sm:pb-24 sm:pt-16"
        style={{ backgroundColor: theme.primaryBg }}
      >
        <div className="mx-auto max-w-[1080px]">
          <h2
            className="text-[40px] leading-tight sm:text-[54px]"
            style={{
              fontFamily: theme.displayFont,
              fontStyle: theme.displayItalic ? 'italic' : 'normal',
              color: theme.sectionHeadingColor,
            }}
          >
            {invitation.introHeading}
          </h2>
          <p className="mx-auto mt-3 max-w-[780px] text-[18px] leading-[1.6] text-white/95 sm:text-[20px]">
            {invitation.introQuote}
          </p>

          {/* 2-Column Side-by-Side Couple Cards (1-Col on Mobile or Single Profile Event) */}
          <div
            className={`mt-24 grid gap-20 ${
              invitation.person2
                ? 'grid-cols-1 md:grid-cols-2 md:gap-12'
                : 'mx-auto max-w-[480px] grid-cols-1'
            }`}
          >
            {[invitation.person1, invitation.person2]
              .filter((p): p is NonNullable<typeof p> => Boolean(p))
              .map((person, idx) => (
                <div
                  key={`${person.name}-${idx}`}
                  className="relative flex flex-col items-center rounded-[25px] px-6 pb-10 pt-4 text-center"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    borderTop: `1px solid ${theme.coupleCardBorder}`,
                    borderBottom: `2px solid ${theme.coupleCardBorder}`,
                    boxShadow: theme.coupleCardGlow,
                  }}
                >
                  {/* Overlapping Tall Oval Portrait matching yuni-sury */}
                  <div className="-mt-20 mb-6 h-[290px] w-[235px] overflow-hidden rounded-[250px] border-2 border-[#F3EDE1]/85 shadow-xl sm:h-[340px] sm:w-[275px]">
                    <img
                      src={assetUrl(person.photo || '/images/couple-kebaya-1.jpg')}
                      alt={person.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>

                  {/* Name flanked by horizontal lines */}
                  <div className="flex w-full items-center gap-4">
                    <span className="h-[1px] flex-1 bg-white/70" />
                    <h3
                      className="text-[28px] leading-tight sm:text-[34px]"
                      style={{
                        fontFamily: theme.displayFont,
                        fontStyle: theme.displayItalic ? 'italic' : 'normal',
                        color: theme.sectionHeadingColor,
                      }}
                    >
                      {person.name}
                    </h3>
                    <span className="h-[1px] flex-1 bg-white/70" />
                  </div>

                  <p className="mt-4 text-[18px] font-medium text-white/95">
                    {person.roleLabel}
                  </p>
                  <p className="mt-1 whitespace-pre-line text-[18px] leading-[1.55] text-white/90">
                    {person.parents}
                  </p>

                  {showInstagramLinks && person.instagram && (
                    <a
                      href={`https://instagram.com/${person.instagram.replace(/^@/, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Instagram ${person.name}`}
                      className="mt-5 inline-flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:scale-110 hover:bg-white/15"
                    >
                      <Instagram className="h-7 w-7 stroke-[1.75]" />
                    </a>
                  )}
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: CIRCULAR CAROUSEL + COUNTDOWN + AKAD & RESEPSI
         ============================================================ */}
      <section className="relative z-10 overflow-hidden px-4 pb-20 pt-14 text-center sm:px-8 sm:pb-24">
        {/* Desaturated Blurred Photo Backdrop */}
        <img
          src={assetUrl(coverSlides[0])}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-105 object-cover blur-[6px] grayscale"
        />
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 mx-auto max-w-[980px]">
          {/* 3-Up Circular Photo Carousel */}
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
                  className="aspect-square cursor-pointer overflow-hidden rounded-full border-2 border-white/85 shadow-xl transition-transform duration-500 hover:scale-[1.03]"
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

          {/* Translucent Frosted Countdown + Events Container */}
          <div
            className="mx-auto rounded-[16px] px-5 py-10 shadow-2xl backdrop-blur-md sm:px-12 sm:py-14"
            style={{ backgroundColor: theme.eventPanelBg }}
          >
            <p className="mx-auto max-w-[680px] text-[18px] leading-[1.55] text-white sm:text-[20px]">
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
                  className="flex flex-col items-center justify-center rounded-[12px] py-4 shadow-md sm:py-5"
                  style={{
                    backgroundColor: theme.countdownTileBg,
                    color: theme.countdownTileText,
                  }}
                >
                  <span
                    className="text-[28px] leading-none sm:text-[38px]"
                    style={{ fontFamily: theme.displayFont }}
                  >
                    {unit.value}
                  </span>
                  <span className="mt-1.5 text-[12px] font-semibold tracking-wider sm:text-[14px]">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Event Schedule Blocks (Akad Nikah & Acara Resepsi / Birthday / Khitan) */}
            <div className="mt-12 space-y-12">
              {invitation.events.map((ev, idx) => (
                <div key={`${ev.title}-${idx}`} className="flex flex-col items-center">
                  <h3
                    className="text-[36px] leading-tight sm:text-[44px]"
                    style={{
                      fontFamily: theme.displayFont,
                      fontStyle: theme.displayItalic ? 'italic' : 'normal',
                      color: theme.sectionHeadingColor,
                    }}
                  >
                    {ev.title}
                  </h3>

                  <p className="mt-3 text-[19px] font-medium text-white sm:text-[21px]">
                    {ev.date}
                  </p>
                  <p className="mt-1 text-[19px] font-medium text-white sm:text-[21px]">
                    {ev.time}
                  </p>

                  {/* Circular Location Pin Badge */}
                  <div
                    className="my-4 flex h-11 w-11 items-center justify-center rounded-full shadow-md"
                    style={{ backgroundColor: theme.countdownTileBg, color: '#FFFFFF' }}
                  >
                    <MapPin className="h-5 w-5" />
                  </div>

                  <p className="text-[19px] font-bold uppercase tracking-wide text-white sm:text-[21px]">
                    {ev.venueName}
                  </p>
                  <p className="mt-1 max-w-[560px] text-[17px] leading-relaxed text-white/90 sm:text-[19px]">
                    {ev.address}
                  </p>

                  {ev.mapsUrl && (
                    <a
                      href={ev.mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 inline-flex items-center gap-2.5 rounded-full px-7 py-2.5 text-[15px] font-bold uppercase tracking-[0.06em] shadow-lg transition hover:scale-[1.03]"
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
              ))}
            </div>

            {/* Save the Date / Add to Google Calendar (Gold & Platinum) */}
            {showCalendarLink && (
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
            )}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: LOVE STORY (PLATINUM) + GALLERY (GOLD/PLATINUM) + QUOTE + GIFT + RSVP
         ============================================================ */}
      <section
        className="relative z-10 px-4 pb-14 pt-16 text-center sm:px-10"
        style={{ backgroundColor: theme.primaryBg }}
      >
        <div className="mx-auto max-w-[1000px]">
          {/* PLATINUM EXCLUSIVE: LOVE STORY TIMELINE */}
          {showLoveStorySection && invitation.loveStory && (
            <div className="mx-auto mb-16 max-w-[820px]">
              <div className="relative mb-10 flex flex-col items-center">
                <span className="relative z-20 text-[18px] font-semibold uppercase tracking-[0.14em] text-white sm:text-[21px]">
                  OUR STORY
                </span>
                <h2
                  className="relative z-10 -mt-3 text-[40px] leading-tight sm:text-[54px]"
                  style={{
                    fontFamily: theme.displayFont,
                    fontStyle: theme.displayItalic ? 'italic' : 'normal',
                    color: theme.sectionHeadingColor,
                  }}
                >
                  Kisah Cinta Kami
                </h2>
              </div>

              <div className="relative mx-auto space-y-6 text-left before:absolute before:bottom-3 before:left-5 before:top-3 before:w-[1.5px] before:bg-white/30 sm:before:left-1/2 sm:before:-translate-x-1/2">
                {invitation.loveStory.map((milestone, idx) => (
                  <div
                    key={`${milestone.year}-${idx}`}
                    className={`relative flex flex-col pl-12 sm:w-1/2 sm:pl-0 ${
                      idx % 2 === 0
                        ? 'sm:pr-10 sm:text-right'
                        : 'sm:ml-auto sm:pl-10 sm:text-left'
                    }`}
                  >
                    <span
                      className={`absolute left-[13px] top-5 h-3.5 w-3.5 rounded-full border-2 border-white shadow sm:top-6 ${
                        idx % 2 === 0
                          ? 'sm:left-auto sm:-right-[7px]'
                          : 'sm:-left-[7px]'
                      }`}
                      style={{ backgroundColor: theme.accentCream }}
                    />
                    <div
                      className="rounded-[18px] border border-white/20 bg-black/15 p-5 shadow-lg backdrop-blur-xs"
                    >
                      <span
                        className="inline-block rounded-full px-3 py-0.5 text-[13px] font-bold tracking-wider"
                        style={{
                          backgroundColor: theme.hadirBadgeBg,
                          color: theme.hadirBadgeText,
                        }}
                      >
                        {milestone.year}
                      </span>
                      <h3
                        className="mt-2.5 text-[24px] leading-snug sm:text-[28px]"
                        style={{
                          fontFamily: theme.displayFont,
                          fontStyle: theme.displayItalic ? 'italic' : 'normal',
                          color: theme.sectionHeadingColor,
                        }}
                      >
                        {milestone.title}
                      </h3>
                      <p className="mt-1.5 text-[17px] leading-relaxed text-white/90 sm:text-[18px]">
                        {milestone.story}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============================================================
              ADD-ON 3: VIDEO LOVE STORY (+35k)
             ============================================================ */}
          {videoLoveEmbed && videoLoveEmbed.type !== 'none' && (
            <div className="mx-auto mb-16 max-w-[820px]">
              <div className="relative mb-8 flex flex-col items-center">
                <span className="relative z-20 text-[18px] font-semibold uppercase tracking-[0.14em] text-white sm:text-[21px]">
                  CINEMA MOMENT
                </span>
                <h2
                  className="relative z-10 -mt-3 text-[40px] leading-tight sm:text-[54px]"
                  style={{
                    fontFamily: theme.displayFont,
                    fontStyle: theme.displayItalic ? 'italic' : 'normal',
                    color: theme.sectionHeadingColor,
                  }}
                >
                  Video Love Story
                </h2>
              </div>

              <div className="overflow-hidden rounded-[18px] border border-white/25 bg-black shadow-2xl">
                <div className="aspect-video w-full">
                  {videoLoveEmbed.type === 'video' ? (
                    <video src={videoLoveEmbed.src} controls className="h-full w-full" />
                  ) : (
                    <iframe
                      src={videoLoveEmbed.src}
                      title={`Video Love Story ${invitation.coupleTitle}`}
                      allow="autoplay; fullscreen"
                      className="h-full w-full border-0"
                    />
                  )}
                </div>
              </div>
              <div className="mt-3">
                <a
                  href={invitation.videoLoveStoryUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[15px] text-white/80 underline-offset-4 hover:text-white hover:underline"
                >
                  <Film className="h-4 w-4" />
                  Buka Video di Layar Penuh
                </a>
              </div>
            </div>
          )}

          {/* GOLD & PLATINUM: WEDDING GALLERY + LIGHTBOX */}
          {showGallerySection && (
            <>
              <div className="relative mb-10 flex flex-col items-center">
                <span className="relative z-20 text-[18px] font-semibold uppercase tracking-[0.12em] text-white sm:text-[21px]">
                  OUR MOMENT
                </span>
                <h2
                  className="relative z-10 -mt-3 text-[40px] leading-tight sm:text-[54px]"
                  style={{
                    fontFamily: theme.displayFont,
                    fontStyle: theme.displayItalic ? 'italic' : 'normal',
                    color: theme.sectionHeadingColor,
                  }}
                >
                  {invitation.eventType === 'wedding' ? 'Wedding Gallery' : 'Event Gallery'}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:gap-6">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-[10px] bg-black/15 shadow-lg focus:outline-none focus:ring-2 focus:ring-[#F3EDE1]"
                  >
                    <img
                      src={assetUrl(imgUrl)}
                      alt={`Foto Galeri ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15" />
                  </button>
                ))}
              </div>
            </>
          )}

          {/* ============================================================
              ADD-ON 1: VIRTUAL PHOTOBOOTH (+50k)
             ============================================================ */}
          {invitation.enableVirtualPhotobooth && (
            <VirtualPhotoboothWidget
              coupleTitle={invitation.coupleTitle}
              eventDate={invitation.eventDateDisplay}
              primaryColor={theme.primaryBg}
              accentColor={theme.accentCream}
              displayFont={theme.displayFont}
              brandName={settings?.shortName || 'Momenta Photobooth'}
            />
          )}

          {/* ============================================================
              ADD-ON 2: GALERI DRIVE FOTO DARI HP TAMU (+50k)
             ============================================================ */}
          {invitation.enableGuestDrive && (
            <div className="mx-auto mt-16 max-w-[780px] rounded-[22px] border border-white/25 bg-black/15 px-6 py-9 text-center backdrop-blur-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-[#F3EDE1]">
                <FolderUp className="h-6 w-6" />
              </div>
              <h3
                className="mt-3 text-[34px] leading-tight sm:text-[42px]"
                style={{
                  fontFamily: theme.displayFont,
                  color: theme.sectionHeadingColor,
                }}
              >
                Bagikan Foto Momenmu
              </h3>
              <p className="mx-auto mt-2 max-w-[560px] text-[17px] leading-relaxed text-white/90">
                Punya foto atau video seru saat acara berlangsung? Unggah langsung dari HP Anda ke <strong>Galeri Google Drive</strong> kenangan <strong>{invitation.coupleTitle}</strong>!
              </p>
              <a
                href={invitation.guestDriveUrl || 'https://drive.google.com'}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full px-7 py-3 text-[16px] font-bold shadow-lg transition hover:scale-[1.03]"
                style={{
                  backgroundColor: theme.rsvpButtonBg,
                  color: theme.rsvpButtonText,
                }}
              >
                <FolderUp className="h-4 w-4" />
                Unggah Foto ke Google Drive
              </a>
            </div>
          )}

          {/* ============================================================
              SECTION 5: QURANIC VERSE / QUOTE WITH WHITE DOVE DIVIDER
             ============================================================ */}
          <div className="mx-auto mt-16 max-w-[820px] px-2">
            <div className="flex items-center gap-5 text-white">
              <span className="h-[1px] flex-1 bg-white/75" />
              <DoveOrnament style={theme.ornamentStyle} />
              <span className="h-[1px] flex-1 bg-white/75" />
            </div>

            <p className="mt-7 text-[18px] leading-[1.65] text-white/95 sm:text-[20px]">
              {invitation.verseText}
            </p>

            <div className="mt-7 flex items-center gap-5">
              <span className="h-[1px] flex-1 bg-white/75" />
              <span className="text-[17px] font-semibold tracking-wide text-white sm:text-[19px]">
                {invitation.verseRef}
              </span>
              <span className="h-[1px] flex-1 bg-white/75" />
            </div>
          </div>

          {/* ============================================================
              OPTIONAL SECTION: AMPLOP DIGITAL / WEDDING GIFT (Gold & Platinum)
             ============================================================ */}
          {showGiftSection && invitation.gifts && (
            <div className="mx-auto mt-16 max-w-[780px] rounded-[20px] border border-white/20 bg-black/10 px-6 py-9">
              <div className="flex items-center justify-center gap-2 text-[#F3EDE1]">
                <Gift className="h-6 w-6" />
                <h3
                  className="text-[32px] sm:text-[38px]"
                  style={{
                    fontFamily: theme.displayFont,
                    color: theme.sectionHeadingColor,
                  }}
                >
                  Wedding Gift
                </h3>
              </div>
              <p className="mt-2 text-[17px] text-white/90">
                Doa restu Anda merupakan karunia terindah bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat mengirimkan kado secara cashless melalui rekening berikut:
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {invitation.gifts.map((g, idx) => (
                  <div
                    key={`${g.accountNumber}-${idx}`}
                    className="flex flex-col items-center rounded-[14px] px-5 py-5 text-center shadow-md"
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
          )}

          {/* ============================================================
              SECTION 6: RSVP FORM & PERSISTENT WISHES FEED
             ============================================================ */}
          <div className="mx-auto mt-16 max-w-[780px] pb-6 text-left">
            <div className="text-center">
              <h2
                className="text-[44px] leading-tight sm:text-[54px]"
                style={{
                  fontFamily: theme.displayFont,
                  color: theme.sectionHeadingColor,
                }}
              >
                RSVP
              </h2>
              <p className="mt-2 text-[19px] text-white/95 sm:text-[21px]">
                Kirim Pesan Konfirmasi dan Reservasi Kehadiran.
              </p>
            </div>

            <form onSubmit={handleSubmitRsvp} className="mt-8 space-y-5">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[18px] font-medium text-white">
                  <span>Nama Lengkap</span>
                  <span className="text-red-400">*</span>
                  <span className="text-[15px] text-white/55">({rsvpName.length}/100)</span>
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                  placeholder="Masukkan nama lengkap Anda"
                  className="w-full rounded-[8px] px-4 py-3.5 text-[17px] outline-none ring-2 ring-transparent transition focus:ring-white/60"
                  style={{
                    backgroundColor: theme.rsvpInputBg,
                    color: theme.rsvpInputText,
                  }}
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[18px] font-medium text-white">
                  <span>Status Kehadiran</span>
                  <span className="text-red-400">*</span>
                </label>
                <select
                  value={rsvpAttendance}
                  onChange={(e) =>
                    setRsvpAttendance(e.target.value as '' | 'Hadir' | 'Tidak Hadir')
                  }
                  className="w-full cursor-pointer rounded-[8px] px-4 py-3.5 text-[17px] outline-none ring-2 ring-transparent transition focus:ring-white/60"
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
                <label className="mb-1.5 flex items-center gap-1.5 text-[18px] font-medium text-white">
                  <span>Ucapan/Pesan</span>
                  <span className="text-[15px] text-white/55">({rsvpMessage.length}/500)</span>
                </label>
                <textarea
                  rows={4}
                  maxLength={500}
                  value={rsvpMessage}
                  onChange={(e) => setRsvpMessage(e.target.value)}
                  placeholder="Berikan Ucapan Dan Doa Restu"
                  className="w-full resize-y rounded-[8px] px-4 py-3.5 text-[17px] outline-none ring-2 ring-transparent transition focus:ring-white/60"
                  style={{
                    backgroundColor: theme.rsvpInputBg,
                    color: theme.rsvpInputText,
                  }}
                />
              </div>

              {rsvpFeedback && (
                <div
                  className={`rounded-[8px] px-4 py-2.5 text-[16px] font-medium ${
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
                  className="cursor-pointer rounded-full px-10 py-3 text-[18px] font-bold shadow-lg transition hover:scale-[1.03] disabled:opacity-60"
                  style={{
                    backgroundColor: theme.rsvpButtonBg,
                    color: theme.rsvpButtonText,
                  }}
                >
                  {submittingRsvp ? 'Mengirim...' : 'Konfirmasi'}
                </button>
              </div>
            </form>

            {/* Wishes Feed matching step_63_shot_1_yuni_s7_rsvp_wishes_actual.png */}
            <div className="mt-10">
              {rsvps.length === 0 ? (
                <p className="py-6 text-center text-[17px] text-white/75">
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
                            <span className="text-[19px] font-bold text-white">
                              {wish.name}
                            </span>
                            {wish.attendance === 'Hadir' ? (
                              <span
                                className="rounded-[5px] px-3 py-0.5 text-[14px] font-semibold"
                                style={{
                                  backgroundColor: theme.hadirBadgeBg,
                                  color: theme.hadirBadgeText,
                                }}
                              >
                                Hadir
                              </span>
                            ) : (
                              <span className="text-[15px] text-white/80">Tidak Hadir</span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[14px] text-white/70">
                            {formatIndonesianTimestamp(wish.createdAt)}
                          </p>
                          {wish.message && (
                            <p className="mt-1.5 whitespace-pre-line text-[18px] leading-snug text-white/95">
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
                        className="cursor-pointer rounded-full border border-white/40 px-6 py-2 text-[15px] font-medium text-white transition hover:bg-white/15"
                      >
                        Load More ({rsvps.length - visibleWishCount} lagi)
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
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

        <div
          className="relative z-10 mx-auto w-full max-w-[680px] rounded-[15px] px-6 py-12 backdrop-blur-md sm:px-12 sm:py-14"
          style={{
            backgroundColor: theme.closingCardBg,
            boxShadow: theme.closingCardGlow,
          }}
        >
          {/* Layered Heading: TERIMA KASIH overlapping Atas Kehadiran & Doa Restunya */}
          <div className="flex flex-col items-center">
            <span className="relative z-20 text-[19px] font-semibold uppercase tracking-[0.1em] text-white sm:text-[22px]">
              TERIMA KASIH
            </span>
            <h2
              className="relative z-10 -mt-3 text-[34px] leading-[1.15] sm:text-[46px]"
              style={{
                fontFamily: theme.displayFont,
                fontStyle: theme.displayItalic ? 'italic' : 'normal',
                color: theme.closingHeadingColor,
                textShadow: '0 2px 12px rgba(0,0,0,0.28)',
              }}
            >
              Atas Kehadiran
              <br />
              &amp; Doa Restunya
            </h2>
          </div>

          <p className="mt-6 text-[18px] leading-[1.6] text-white/95 sm:text-[20px]">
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

          <p className="mt-6 text-[19px] font-medium text-white sm:text-[21px]">
            {invitation.closingSignOff}
          </p>
          <p
            className="mt-1.5 text-[28px] leading-tight sm:text-[34px]"
            style={{
              fontFamily: theme.displayFont,
              fontStyle: theme.displayItalic ? 'italic' : 'normal',
              color: theme.sectionHeadingColor,
            }}
          >
            {invitation.coupleTitle}
          </p>

          <div className="mx-auto mt-7 flex max-w-[320px] items-center gap-4 text-white">
            <span className="h-[1px] flex-1 bg-white/80" />
            <DoveOrnament style={theme.ornamentStyle} />
            <span className="h-[1px] flex-1 bg-white/80" />
          </div>
        </div>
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
        <p
          className="mt-4 text-[24px] leading-snug sm:text-[28px]"
          style={{
            fontFamily: theme.displayFont,
            color: theme.sectionHeadingColor,
          }}
        >
          {settings?.brandName || 'Momenta Photobooth & Videobooth'}
        </p>

        <div className="mt-5 flex items-center justify-center gap-6">
          <a
            href={`https://wa.me/${(settings?.whatsappNumber || '6281234567890').replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp Momenta Photobooth"
            className="text-white transition hover:scale-110 hover:opacity-85"
          >
            <MessageCircle className="h-7 w-7 stroke-[1.75]" />
          </a>
          <a
            href={`https://instagram.com/${(settings?.instagramHandle || 'momentaphotobooth').replace(/^@/, '')}`}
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
