import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  Lock,
  MessageCircle,
  MessageSquareHeart,
  Pause,
  Play,
  Send,
  Video,
} from 'lucide-react';
import { api } from '../utils/api';
import { buildInvitationUrl } from '../utils/assets';
import {
  buildClientPortalUrl,
  isValidClientLunasToken,
  toEmbedVideoUrl,
} from '../utils/orderSync';
import { MomentaLogo } from '../components/MomentaLogo';
import type { BrandSettings, InvitationData } from '../types';

const INTERACTIVE_TUTORIAL_STEPS = [
  {
    step: '01',
    title: 'Tulis Daftar Nama Tamu',
    desc: 'Ketik atau tempel daftar nama tamu di kolom kiri — pisahkan setiap nama tamu dengan Enter (1 nama per baris), contoh: "Bapak Budi & Ibu".',
    previewText: 'Bapak Budi Santoso & Ibu\nKeluarga Besar H. Ahmad\nRina & Pasangan',
  },
  {
    step: '02',
    title: 'Sesuaikan Template Pesan WA',
    desc: 'Ubah kata pengantar undangan jika diperlukan. Kode {guestName} dan {inviteUrl} otomatis diganti dengan nama & link masing-masing tamu.',
    previewText: 'Kepada Yth. Bapak Budi Santoso & Ibu...\nLink Undangan: https://.../u/pasangan?to=Bapak+Budi',
  },
  {
    step: '03',
    title: 'Klik Kirim WA atau Salin Pesan',
    desc: 'Di kolom kanan otomatis muncul tombol hijau "Kirim WA" untuk tiap tamu. Cukup klik untuk langsung mengirim lewat WhatsApp Anda.',
    previewText: '[Salin Link]  [Salin Pesan]  [Kirim WA →]',
  },
  {
    step: '04',
    title: 'Nama Tamu Muncul Otomatis di Cover',
    desc: 'Saat tamu membuka link tersebut, nama mereka langsung tampil rapi di bawah "Kepada Yth." pada sampul depan undangan digital Anda!',
    previewText: 'Kepada Yth.\nBapak Budi Santoso & Ibu\n[ BUKA UNDANGAN ]',
  },
];

export const ClientGuestPortalPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const aksesToken =
    searchParams.get('akses') || new URLSearchParams(window.location.search).get('akses') || '';

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [guestNamesText, setGuestNamesText] = useState(
    'Bapak Budi Santoso & Ibu\nKeluarga Besar H. Ahmad\nRina & Pasangan'
  );
  const [waTemplate, setWaTemplate] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Built-in interactive visual tutorial player state (used when no external tutorial video URL is set)
  const [tutorialIdx, setTutorialIdx] = useState(0);
  const [tutorialPlaying, setTutorialPlaying] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getInvitation(slug)
      .then((res) => {
        setInvitation(res.invitation);
        setSettings(res.settings);
        setWaTemplate(res.settings.guestShareTemplate || '');
        document.title = `Generator Link Tamu — ${res.invitation.coupleTitle}`;
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!tutorialPlaying || settings?.guestTutorialVideoUrl) return;
    const id = window.setInterval(() => {
      setTutorialIdx((prev) => (prev + 1) % INTERACTIVE_TUTORIAL_STEPS.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [tutorialPlaying, settings?.guestTutorialVideoUrl]);

  const isLunasAuthorized = useMemo(() => {
    if (!invitation) return false;
    if (isValidClientLunasToken(invitation.slug, aksesToken)) return true;
    return invitation.paymentStatus === 'Lunas' || invitation.paymentStatus === 'Selesai';
  }, [invitation, aksesToken]);

  const parsedGuestLinks = useMemo(() => {
    if (!invitation) return [];
    const lines = guestNamesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    return lines.map((guestName) => {
      const inviteUrl = buildInvitationUrl(invitation.slug, guestName);
      const waMessage = (waTemplate || settings?.guestShareTemplate || '')
        .replace(/\{guestName\}/g, guestName)
        .replace(/\{coupleTitle\}/g, invitation.coupleTitle)
        .replace(/\{eventDate\}/g, invitation.eventDateDisplay)
        .replace(/\{inviteUrl\}/g, inviteUrl);
      return {
        guestName,
        inviteUrl,
        waMessage,
        waUrl: `https://wa.me/?text=${encodeURIComponent(waMessage)}`,
      };
    });
  }, [invitation, guestNamesText, waTemplate, settings]);

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] text-[#1E2421]">
        <MomentaLogo variant="dark" className="h-16 w-auto animate-pulse" />
        <p className="font-jakarta mt-3 text-sm text-[#636965]">Memuat Portal Klien...</p>
      </div>
    );
  }

  if (notFound || !invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] px-6 text-center">
        <MomentaLogo variant="dark" className="h-16 w-auto" />
        <h1 className="font-cormorant mt-5 text-3xl font-bold text-[#1E2421]">
          Undangan Tidak Ditemukan
        </h1>
        <Link
          to="/"
          className="font-jakarta mt-5 rounded-full bg-[#1E2421] px-6 py-2.5 text-xs font-semibold text-[#F6EFE2]"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  // Gate if Admin has NOT confirmed Lunas
  if (!isLunasAuthorized) {
    const adminWa = (settings?.whatsappNumber || '6281234567890').replace(/[^0-9]/g, '');
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] px-4 py-12 text-center">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#DFD7C8] bg-white shadow-xl">
          <div className="border-b-2 border-[#C9A96E]/60 bg-[#1E2421] px-6 py-8 text-[#F6EFE2]">
            <div className="flex justify-center">
              <MomentaLogo variant="cream" className="h-12 w-auto" />
            </div>
            <div className="mx-auto mt-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#C9A96E]/20 text-[#D9BC84]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="font-cormorant mt-3 text-[28px] font-bold">
              Akses Menunggu Konfirmasi Lunas
            </h1>
          </div>
          <div className="space-y-4 p-6">
            <p className="font-jakarta text-sm leading-relaxed text-[#5C625E]">
              Fitur <strong>Generator Link Tamu</strong> untuk undangan{' '}
              <strong>{invitation.coupleTitle}</strong> hanya aktif setelah pembayaran dikonfirmasi{' '}
              <strong>Lunas</strong> oleh Admin Momenta Photobooth.
            </p>
            <a
              href={`https://wa.me/${adminWa}?text=${encodeURIComponent(
                `Halo Admin Momenta, mohon bantu konfirmasi Lunas untuk undangan ${invitation.coupleTitle} (/u/${invitation.slug}) agar saya bisa akses Generator Link Tamu.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Hubungi Admin via WhatsApp
            </a>
            <Link
              to="/"
              className="font-jakarta inline-block text-xs font-medium text-[#7A7E7B] hover:text-[#1E2421]"
            >
              Kembali ke Katalog Momenta
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const externalTutorial = settings?.guestTutorialVideoUrl
    ? toEmbedVideoUrl(settings.guestTutorialVideoUrl)
    : null;
  const activeSlide = INTERACTIVE_TUTORIAL_STEPS[tutorialIdx];

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#1E2421]">
      {/* Formal Client Portal Header */}
      <header className="border-b-2 border-[#C9A96E]/60 bg-[#1E2421] text-[#F6EFE2]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <MomentaLogo variant="cream" className="h-10 w-auto" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-cormorant text-[22px] font-bold leading-none text-[#FAF6EE]">
                  {invitation.coupleTitle}
                </h1>
                <span className="font-jakarta inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" /> Lunas
                </span>
              </div>
              <p className="font-jakarta mt-0.5 text-[11px] text-[#D9BC84]">
                Portal Generator Link Nama Tamu &amp; Panduan Video
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={buildInvitationUrl(invitation.slug)}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-[#C9A96E]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Lihat Undangan
            </a>
            <a
              href={buildClientPortalUrl(invitation.slug, 'rsvp', true)}
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full bg-[#C9A96E] px-3.5 py-1.5 text-xs font-bold text-[#1E2421] transition hover:bg-[#DEC087]"
            >
              <MessageSquareHeart className="h-3.5 w-3.5" />
              Buka Rekap RSVP
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
        {/* ============================================================
            SECTION 1: VIDEO TUTORIAL CARA PENGGUNAAN
           ============================================================ */}
        <section className="overflow-hidden rounded-2xl border border-[#DFD7C8] bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE9DD] bg-[#FAF8F4] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Video className="h-4 w-4 text-[#9A7B48]" />
              <h2 className="font-cormorant text-[22px] font-bold text-[#1E2421]">
                Video Tutorial Cara Kirim Undangan ke Nama Tamu
              </h2>
            </div>
            {!externalTutorial && (
              <button
                type="button"
                onClick={() => setTutorialPlaying((p) => !p)}
                className="font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D8CCB7] bg-white px-3 py-1 text-xs font-semibold text-[#1E2421]"
              >
                {tutorialPlaying ? (
                  <>
                    <Pause className="h-3 w-3" /> Jeda Panduan
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current" /> Putar Panduan
                  </>
                )}
              </button>
            )}
          </div>

          {externalTutorial && externalTutorial.type !== 'none' ? (
            <div className="aspect-video max-h-[420px] w-full bg-black">
              {externalTutorial.type === 'video' ? (
                <video src={externalTutorial.src} controls className="h-full w-full" />
              ) : (
                <iframe
                  src={externalTutorial.src}
                  title="Video Tutorial Generator Link Tamu"
                  allow="autoplay; fullscreen"
                  className="h-full w-full border-0"
                />
              )}
            </div>
          ) : (
            /* Interactive 4-Step Animated Video-Style Walkthrough */
            <div className="grid grid-cols-1 items-center gap-6 bg-[#1E2421] p-6 text-[#F6EFE2] md:grid-cols-12 sm:p-8">
              <div className="md:col-span-7">
                <span className="font-jakarta inline-block rounded-full bg-[#C9A96E] px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#1E2421]">
                  Langkah {activeSlide.step} dari 04
                </span>
                <h3 className="font-cormorant mt-3 text-[30px] font-bold leading-tight text-[#FAF6EE]">
                  {activeSlide.title}
                </h3>
                <p className="font-jakarta mt-2 text-sm leading-relaxed text-[#D9D3C7]">
                  {activeSlide.desc}
                </p>

                {/* Step selector pills */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {INTERACTIVE_TUTORIAL_STEPS.map((st, idx) => (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => {
                        setTutorialIdx(idx);
                        setTutorialPlaying(false);
                      }}
                      className={`font-jakarta cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        idx === tutorialIdx
                          ? 'bg-[#C9A96E] text-[#1E2421]'
                          : 'bg-white/10 text-white/75 hover:bg-white/20'
                      }`}
                    >
                      {st.step}. {st.title.split(' ')[0]} {st.title.split(' ')[1]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-5">
                <div className="rounded-2xl border border-[#C9A96E]/40 bg-black/35 p-5 font-mono text-xs leading-relaxed text-[#F3E4C6] shadow-inner">
                  <div className="mb-3 flex items-center gap-1.5 border-b border-white/10 pb-2 text-[10px] uppercase tracking-widest text-white/50">
                    <span className="h-2 w-2 rounded-full bg-red-400" />
                    <span className="h-2 w-2 rounded-full bg-amber-300" />
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="ml-2">Simulasi Langkah {activeSlide.step}</span>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed">
                    {activeSlide.previewText}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ============================================================
            SECTION 2: GENERATOR LINK TAMU MASSAL (?to=)
           ============================================================ */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs lg:col-span-5">
            <div>
              <h2 className="font-cormorant flex items-center gap-2 text-[24px] font-bold text-[#1E2421]">
                <Link2 className="h-5 w-5 text-[#B08D57]" />
                Buat Link Tamu Personal
              </h2>
              <p className="font-jakarta mt-1 text-xs text-[#636965]">
                Ketik atau tempel nama tamu (1 nama per baris) untuk langsung mendapatkan tombol kirim WhatsApp otomatis.
              </p>
            </div>

            <div>
              <label className="font-jakarta mb-1.5 block text-xs font-semibold text-[#4E5450]">
                Daftar Nama Tamu (1 nama per baris)
              </label>
              <textarea
                rows={6}
                value={guestNamesText}
                onChange={(e) => setGuestNamesText(e.target.value)}
                placeholder={'Bapak Budi & Ibu\nKeluarga Besar H. Ahmad\nSiti & Partner'}
                className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] p-3 text-sm outline-none focus:border-[#1E2421]"
              />
            </div>

            <div>
              <label className="font-jakarta mb-1.5 block text-xs font-semibold text-[#4E5450]">
                Template Pesan WhatsApp
              </label>
              <textarea
                rows={7}
                value={waTemplate}
                onChange={(e) => setWaTemplate(e.target.value)}
                className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] p-3 text-xs leading-relaxed outline-none focus:border-[#1E2421]"
              />
              <p className="font-jakarta mt-1 text-[11px] text-[#7A7E7B]">
                Variabel otomatis: <code>{'{guestName}'}</code>, <code>{'{coupleTitle}'}</code>,{' '}
                <code>{'{eventDate}'}</code>, <code>{'{inviteUrl}'}</code>
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-cormorant text-[24px] font-bold text-[#1E2421]">
                Daftar Link Siap Kirim ({parsedGuestLinks.length} Tamu)
              </h3>
              <span className="font-jakarta rounded-full bg-[#FAF6EE] px-3 py-1 text-xs font-semibold text-[#8E6F3A]">
                {invitation.coupleTitle}
              </span>
            </div>

            <div className="space-y-3">
              {parsedGuestLinks.map((item, idx) => (
                <div
                  key={`${item.guestName}-${idx}`}
                  className="rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1E2421] text-xs font-bold text-[#DFC38D]">
                        {idx + 1}
                      </span>
                      <span className="font-jakarta text-sm font-semibold text-[#1E2421]">
                        {item.guestName}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => copyText(`url-${idx}`, item.inviteUrl)}
                        className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DFD7C8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1E2421] hover:bg-neutral-50"
                      >
                        {copiedKey === `url-${idx}` ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        Salin Link
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(`wa-${idx}`, item.waMessage)}
                        className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DFD7C8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1E2421] hover:bg-neutral-50"
                      >
                        {copiedKey === `wa-${idx}` ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        Salin Pesan
                      </button>
                      <a
                        href={item.waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-jakarta inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Send className="h-3 w-3" />
                        Kirim WA
                      </a>
                      <a
                        href={item.inviteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center rounded-lg bg-[#1E2421] px-2.5 py-1.5 text-xs text-white hover:bg-black"
                        title="Lihat Tampilan Undangan"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                  <p className="font-jakarta mt-2 truncate text-[11px] text-[#7A7E7B]">
                    {item.inviteUrl}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
