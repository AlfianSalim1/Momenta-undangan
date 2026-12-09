import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  Facebook,
  Lock,
  MessageCircle,
  Play,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../utils/api';
import { buildInvitationUrl } from '../utils/assets';
import {
  buildClientPortalUrl,
  createFallbackPortalInvitation,
  DEFAULT_TUTORIAL_YOUTUBE_URL,
  extractQueryParam,
  isValidClientLunasToken,
  resolveAdminWaNumber,
  toEmbedVideoUrl,
} from '../utils/orderSync';
import { MomentaLogo } from '../components/MomentaLogo';
import type { BrandSettings, InvitationData } from '../types';

type PresetKey = 'Formal' | 'Muslim' | 'Nasrani' | 'Hindu' | 'English';

const MESSAGE_PRESETS: Record<PresetKey, string> = {
  Formal: `Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i *[nama]* untuk menghadiri acara kami.

*Berikut link undangan kami*, untuk info lengkap dari acara bisa kunjungi :

[link-undangan]

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan untuk hadir dan memberikan doa restu.

Terima kasih banyak atas perhatiannya.

Note : Untuk melihat tampilan terbaik dan warna desain asli, buka link undangan di browser atau chrome, dan Atur dengan mode terang / mode asli, jangan gunakan browser atau chrome dengan mode gelap / Dark Mode`,

  Muslim: `Assalamualaikum Warahmatullahi Wabarakatuh

Yth *[nama]*

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i, teman sekaligus sahabat, untuk menghadiri acara pernikahan kami.

*Berikut link undangan kami*, untuk info lengkap dari acara bisa kunjungi :

[link-undangan]

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan untuk hadir dan memberikan doa restu.

Terima kasih banyak atas perhatiannya.

Wassalamualaikum Warahmatullahi Wabarakatuh`,

  Nasrani: `Kepada Yth.
*[nama]*

Salam Sejahtera Bagi Kita Semua. Tuhan membuat segala sesuatu indah pada waktunya dan mempersatukan kami dalam suatu ikatan pernikahan kudus, semoga Tuhan memberkati dalam mengiringi pernikahan kami.

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara kami.

Berikut link undangan kami:

[link-undangan]

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan untuk hadir dan memberikan doa restu.

Terima kasih.`,

  Hindu: `Kepada Yth.
*[nama]*

Om Swastiastu

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i, teman sekaligus sahabat, untuk menghadiri acara pernikahan kami :

Berikut link undangan kami untuk info lengkap dari acara bisa kunjungi :

[link-undangan]

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan untuk hadir dan memberikan doa restu.

Terima kasih banyak atas perhatiannya.

Om Shanti, Shanti, Shanti, Om.

Note : Untuk melihat tampilan terbaik dan warna desain asli, buka link undangan di browser atau chrome, dan Atur dengan mode terang / mode asli, jangan gunakan browser atau chrome dengan mode gelap / Dark Mode`,

  English: `To Dear.
*[nama]*

Best wishes to us all. God makes everything beautiful in its time and unites us in a holy marriage bond, may God make it happen in accompanying our marriage.

Without reducing respect, please allow us to invite you to attend our event.

Here is our invitation link:

[link-undangan]

It would be a pleasure for us if you would like to attend and give your blessing.

Thank you.

Note: To see the best appearance and original design colors, open the invitation link in a browser or chrome, and set it to light mode / original mode, do not use a browser or chrome with dark mode / Dark Mode`,
};

const SIDEBAR_ACCORDIONS = [
  {
    title: 'Cara Membuat Nama Tamu di Website',
    points: [
      'Masukkan nama tamu undangan kamu pada kolom nama tamu.',
      'Pisahkan dengan baris baru (enter) untuk memisahkan nama yang akan diundang.',
      'Masukkan nama tamu, nama tamu support simbol koma (,) dan titik (.).',
      'Pilih opsi "to" agar nama tamu muncul di luar dan dalam undangan.',
    ],
  },
  {
    title: 'Merubah Kata Pengantar',
    points: [
      'Masukkan teks pengantar sesuai dengan kebutuhan, Anda pun bisa menyisipkan link undangan dan custom nama tamu pada bagian teks pengantar yang akan dikirimkan.',
      'Tambahan shortcode [link-undangan] untuk menyisipkan link undangan ke dalam teks pengantar.',
      'Tambahan shortcode [nama] untuk menyisipkan nama tamu yang akan diundang ke dalam teks pengantar.',
      'Klik Buat Daftar Nama Tamu jika sudah melakukan pengisian untuk mendapatkan link undangan yang akan dikirimkan.',
    ],
  },
  {
    title: 'Cara Sebar Link Ke Tamu Undangan',
    points: [
      'Klik tombol Kirim (WhatsApp) untuk mengirimkan undangan ke kontak WhatsApp tamu yang akan diundang.',
      'Klik tombol Link untuk menyalin link undangan, lalu paste di WA / media sosial.',
      'Klik tombol Text untuk menyalin kata pengantar lengkap beserta link undangan.',
      'Anda bisa menghapus baris tamu yang sudah di-generate dengan menekan tombol Delete.',
      'Sebaiknya test dulu kirim ke pasangan jika baru pertama kali menggunakan fitur ini.',
    ],
  },
  {
    title: 'CATATAN PENTING!',
    points: [
      'Disarankan menggunakan smartphone / HP dan pakai BROWSER CHROME untuk menggunakan generator tamu undangan ini.',
      'Simbol "&" disarankan ditulis "dan" atau diedit manual di pesan WA agar lebih aman di semua browser.',
      'Untuk menampilkan gambar (thumbnail) saat sebar undangan di WA, tunggu beberapa detik setelah klik kirim agar WA memuat pratinjau sebelum ditekan kirim.',
      'Bagikan undangan secara personal melalui pesan WhatsApp para tamu undangan Anda.',
    ],
  },
];

interface GeneratedGuestRow {
  id: string;
  name: string;
  url: string;
  fullText: string;
  waHref: string;
  fbHref: string;
}

export const ClientGuestPortalPage: React.FC = () => {
  const { slug: routeSlug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();

  const slug = extractQueryParam(searchParams, 'id') || routeSlug || 'nadia-rafi';
  const aksesToken = extractQueryParam(searchParams, 'akses');
  const judulParam = extractQueryParam(searchParams, 'judul');

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [openAccordion, setOpenAccordion] = useState<number | null>(null);
  const [paramKey, setParamKey] = useState<'to' | 'dear' | 'kepada'>('to');
  const [guestInput, setGuestInput] = useState('');
  const [activePreset, setActivePreset] = useState<PresetKey>('Formal');
  const [messageTemplate, setMessageTemplate] = useState<string>(MESSAGE_PRESETS.Formal);
  const [generatedRows, setGeneratedRows] = useState<GeneratedGuestRow[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showTutorialModal, setShowTutorialModal] = useState(false);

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
        document.title = `Kirim Undangan — ${res.invitation.coupleTitle} | ${res.settings.shortName}`;
      })
      .catch(async () => {
        if (!active) return;
        // If Admin already signed this slug with a valid LUNAS token (?akses=...),
        // allow the client to use Kirim Undangan on any phone/browser seamlessly!
        if (slug && isValidClientLunasToken(slug, aksesToken)) {
          const fallbackSettings = await api.getSettings().catch(() => null);
          if (!active) return;
          const fallbackInv = createFallbackPortalInvitation(slug, judulParam);
          setInvitation(fallbackInv);
          if (fallbackSettings) setSettings(fallbackSettings);
          document.title = `Kirim Undangan — ${fallbackInv.coupleTitle} | ${
            fallbackSettings?.shortName || 'Momenta Photobooth'
          }`;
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
  }, [slug, aksesToken, judulParam]);

  const isLunasAuthorized = useMemo(() => {
    if (!invitation) return false;
    if (isValidClientLunasToken(invitation.slug, aksesToken)) return true;
    return invitation.paymentStatus === 'Lunas' || invitation.paymentStatus === 'Selesai';
  }, [invitation, aksesToken]);

  const handleSelectPreset = (key: PresetKey) => {
    setActivePreset(key);
    setMessageTemplate(MESSAGE_PRESETS[key]);
  };

  const handleGenerateList = () => {
    if (!invitation) return;
    const names = guestInput
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (names.length === 0) return;

    const rows: GeneratedGuestRow[] = names.map((name, idx) => {
      const url = buildInvitationUrl(invitation.slug, name, paramKey);
      const fullText = messageTemplate
        .replace(/\[nama\]/gi, name)
        .replace(/\[link-undangan\]/gi, url);
      return {
        id: `${Date.now()}-${idx}`,
        name,
        url,
        fullText,
        waHref: `https://api.whatsapp.com/send?phone=&text=${encodeURIComponent(fullText)}`,
        fbHref: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      };
    });

    setGeneratedRows((prev) => [...rows, ...prev]);
    setGuestInput('');
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(key);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const handleDeleteRow = (id: string) => {
    setGeneratedRows((prev) => prev.filter((r) => r.id !== id));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] text-[#1E2421]">
        <MomentaLogo variant="dark" className="h-16 w-auto animate-pulse" />
        <p className="font-jakarta mt-3 text-sm text-[#636965]">Memuat halaman Kirim Undangan...</p>
      </div>
    );
  }

  if (notFound || !invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] px-6 text-center text-[#1E2421]">
        <MomentaLogo variant="dark" className="h-16 w-auto" />
        <h1 className="font-cormorant mt-5 text-3xl font-bold text-[#1E2421]">
          Undangan Tidak Ditemukan
        </h1>
        <p className="font-jakarta mt-2 text-sm text-[#636965]">
          Pastikan parameter <code>?id=nama-undangan</code> pada link Anda sudah benar.
        </p>
        <Link
          to="/"
          className="font-jakarta mt-5 rounded-xl bg-[#1E2421] px-6 py-2.5 text-sm font-semibold text-[#F6EFE2] shadow-sm transition hover:bg-[#2F3934]"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  // Gate if Admin has NOT confirmed Lunas
  if (!isLunasAuthorized) {
    const adminWa = resolveAdminWaNumber(settings?.whatsappNumber);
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
              Halaman <strong>Kirim Undangan (Penambahan Nama Tamu)</strong> untuk{' '}
              <strong>{invitation.coupleTitle}</strong> aktif setelah pembayaran Anda dikonfirmasi{' '}
              <strong>Lunas</strong> oleh Admin {settings?.shortName || 'Momenta Photobooth'}.
            </p>
            <a
              href={`https://wa.me/${adminWa}?text=${encodeURIComponent(
                `Halo Admin Momenta, mohon konfirmasi Lunas untuk undangan ${invitation.coupleTitle} (?id=${invitation.slug}) agar saya bisa akses halaman Kirim Undangan.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Konfirmasi ke WA Admin
            </a>
            <Link
              to="/"
              className="font-jakarta inline-block text-xs font-medium text-[#7A7E7B] hover:text-[#1E2421]"
            >
              Kembali ke Katalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tutorialYoutubeUrl =
    settings?.guestTutorialVideoUrl || DEFAULT_TUTORIAL_YOUTUBE_URL;
  const tutorialEmbed = toEmbedVideoUrl(tutorialYoutubeUrl);
  const rsvpPortalHref = buildClientPortalUrl(invitation.slug, 'rsvp', Boolean(aksesToken));

  return (
    <div className="font-jakarta flex min-h-screen flex-col bg-[#F8F6F1] text-[#1E2421]">
      {/* ============================================================
          MOMENTA FORMAL LUXURY HEADER BANNER
         ============================================================ */}
      <header className="relative overflow-hidden border-b-2 border-[#C9A96E]/60 bg-[#1E2421] text-[#F8F6F1]">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(201,169,110,0.28) 0%, rgba(30,36,33,0) 68%)',
          }}
        />

        {/* Top Bar matching CatalogPage / OrderPage */}
        <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <MomentaLogo variant="cream" className="h-9 w-auto sm:h-10" />
            <div className="hidden sm:block">
              <p className="font-cormorant text-[17px] font-bold leading-none tracking-wide text-[#F3EDE1]">
                {settings?.shortName || 'Momenta Photobooth'}
              </p>
              <p className="font-jakarta mt-0.5 text-[10px] uppercase tracking-[0.2em] text-[#C9A96E]">
                Portal Kirim Undangan
              </p>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={buildInvitationUrl(invitation.slug)}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#F5ECD9] transition hover:border-[#C9A96E] hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#D9BC84]" />
              Buka Undangan
            </a>
            <a
              href={rsvpPortalHref}
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-[#C9A96E]/70 bg-[#C9A96E]/15 px-3.5 py-1.5 text-xs font-semibold text-[#F3E4C6] transition hover:bg-[#C9A96E] hover:text-[#1E2421]"
            >
              Cek RSVP
            </a>
          </div>
        </div>

        {/* Hero Heading */}
        <div className="relative z-10 mx-auto max-w-3xl px-4 pb-11 pt-8 text-center sm:px-6 sm:pb-12 sm:pt-10">
          <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D9BC84]">
            Portal Khusus Pengantin • Penambahan Nama Tamu
          </p>
          <h1 className="font-cormorant mt-1.5 text-[34px] font-bold leading-tight tracking-wide text-[#FAF6EE] sm:text-[46px]">
            Kirim Undangan Untuk Para Tamu
          </h1>
          <p className="font-cormorant mt-1 text-[22px] italic text-[#DFC38D] sm:text-[26px]">
            {invitation.coupleTitle}
          </p>

          <div className="my-4 flex items-center justify-center gap-4">
            <span className="h-[1px] w-16 bg-gradient-to-r from-transparent to-[#C9A96E] sm:w-24" />
            <span className="text-[11px] text-[#C9A96E]">✦</span>
            <span className="h-[1px] w-16 bg-gradient-to-l from-transparent to-[#C9A96E] sm:w-24" />
          </div>

          {/* YouTube Tutorial Quick Bar */}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowTutorialModal(true)}
              className="font-jakarta inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C9A96E] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#1E2421] shadow-md transition hover:bg-[#DEC087]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Tonton Video Tutorial Pengisian Nama Tamu
            </button>
            <a
              href={tutorialYoutubeUrl}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-[#C9A96E]/60 px-4 py-2.5 text-xs font-semibold text-[#F5ECD9] transition hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#D9BC84]" />
              Buka di YouTube
            </a>
          </div>
        </div>
      </header>

      {/* Main 2-Column Container (Left Sidebar Accordions + Right Generator) */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* LEFT COLUMN: Panduan & 4 Collapsible Accordions */}
          <aside className="w-full rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-[0_12px_32px_-20px_rgba(30,36,33,0.18)] lg:w-[30%]">
            <p className="font-jakarta text-[10px] font-bold uppercase tracking-[0.22em] text-[#9A7B48]">
              Panduan Pengisian
            </p>
            <h2 className="font-cormorant mt-1 text-[24px] font-bold leading-snug text-[#1E2421]">
              Kirim Undangan Untuk Para Tamu Spesial.
            </h2>

            <div className="mt-4 space-y-2.5">
              {SIDEBAR_ACCORDIONS.map((acc, idx) => {
                const isOpen = openAccordion === idx;
                return (
                  <div
                    key={acc.title}
                    className="overflow-hidden rounded-xl border border-[#E7E0D3]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : idx)}
                      className={`font-jakarta flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-3 text-left text-[13px] font-semibold transition ${
                        isOpen
                          ? 'bg-[#1E2421] text-[#DFC38D]'
                          : 'bg-[#FAF8F4] text-[#1E2421] hover:bg-[#F3EDE0]'
                      }`}
                    >
                      <span>{acc.title}</span>
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#8E6F3A]" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#E7E0D3] bg-[#FCFBF9] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#4E5450]">
                        <ul className="list-disc space-y-1.5 pl-4">
                          {acc.points.map((pt, i) => (
                            <li key={i}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>

          {/* RIGHT COLUMN: Form Card + Output Table Card */}
          <div className="w-full space-y-6 lg:w-[70%]">
            <div className="rounded-2xl border border-[#DFD7C8] bg-[#FAF6EE] px-5 py-3.5 text-center">
              <p className="font-jakarta text-xs font-medium leading-relaxed text-[#5A4B31] sm:text-[13px]">
                Buat undangan jadi lebih eksklusif dan personal untuk setiap tamu yang akan diundang. Silakan generate link personal di bawah ini.
              </p>
            </div>

            {/* Main Generator Card */}
            <div className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-[0_12px_32px_-20px_rgba(30,36,33,0.18)] sm:p-6">
              {/* Row 1: Guest Name Header + Query Param Dropdown ("Pilih: to / dear / kepada") */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <label
                    htmlFor="contact-textarea"
                    className="font-cormorant block text-[24px] font-bold leading-tight text-[#1E2421]"
                  >
                    Silahkan Masukan Nama Tamu
                  </label>
                  <p className="font-jakarta mt-1 text-xs text-[#636965]">
                    * Gunakan baris baru (
                    <kbd className="rounded bg-[#1E2421] px-1.5 py-0.5 text-[10px] font-semibold text-[#DFC38D]">
                      ↵ Enter
                    </kbd>
                    ) untuk memisahkan nama yang akan Anda undang.
                  </p>
                </div>

                <div className="w-full sm:w-[130px]">
                  <label
                    htmlFor="param-select"
                    className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]"
                  >
                    Pilih Opsi URL
                  </label>
                  <select
                    id="param-select"
                    value={paramKey}
                    onChange={(e) =>
                      setParamKey(e.target.value as 'to' | 'dear' | 'kepada')
                    }
                    className="font-jakarta w-full cursor-pointer rounded-xl border border-[#DED6C7] bg-[#FCFBF9] px-3 py-2 text-sm font-semibold text-[#1E2421] outline-none focus:border-[#1E2421]"
                  >
                    <option value="to">to</option>
                    <option value="dear">dear</option>
                    <option value="kepada">kepada</option>
                  </select>
                </div>
              </div>

              <textarea
                id="contact-textarea"
                rows={5}
                value={guestInput}
                onChange={(e) => setGuestInput(e.target.value)}
                placeholder={'Contoh:\nBapak Budi Santoso\nIbu Siti Rahma\nRaka dan Partner'}
                className="font-jakarta mt-3 w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] p-3.5 text-sm text-[#1E2421] outline-none transition focus:border-[#1E2421] focus:bg-white"
              />

              {/* Message Template Header */}
              <div className="mt-6 border-t border-[#EFE9DD] pt-5">
                <label
                  htmlFor="message-textarea"
                  className="font-cormorant block text-[24px] font-bold leading-tight text-[#1E2421]"
                >
                  Silahkan Masukan Text Pengantar
                </label>
                <p className="font-jakarta mt-1 text-xs text-[#636965]">
                  * Isikan text <strong className="text-[#1E2421]">[link-undangan]</strong> agar otomatis tercantum link halaman undangan.
                </p>
                <p className="font-jakarta mt-0.5 text-xs text-[#636965]">
                  * Gunakan <strong className="text-[#1E2421]">[nama]</strong> untuk menyertakan nama tamu secara otomatis.
                </p>
              </div>

              {/* 5 Preset Buttons: Formal | Muslim | Nasrani | Hindu | English */}
              <div className="mt-4">
                <p className="font-jakarta mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#8E6F3A]">
                  Pilih Template Ucapan Pengantar
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {(['Formal', 'Muslim', 'Nasrani', 'Hindu', 'English'] as PresetKey[]).map(
                    (preset) => {
                      const isActive = activePreset === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleSelectPreset(preset)}
                          className={`font-jakarta cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                            isActive
                              ? 'bg-[#1E2421] text-[#DFC38D] shadow-sm'
                              : 'border border-[#DFD7C8] bg-[#FAF6EE] text-[#1E2421] hover:border-[#C9A96E] hover:bg-[#F3EDE0]'
                          }`}
                        >
                          {preset}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <textarea
                id="message-textarea"
                rows={12}
                value={messageTemplate}
                onChange={(e) => setMessageTemplate(e.target.value)}
                placeholder="Masukan kata pengantar"
                className="font-jakarta mt-4 w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] p-3.5 text-sm leading-relaxed text-[#1E2421] outline-none transition focus:border-[#1E2421] focus:bg-white"
              />

              {/* Centered Generate Button */}
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={handleGenerateList}
                  className="font-jakarta cursor-pointer rounded-xl bg-[#1E2421] px-7 py-3 text-sm font-bold text-[#F6EFE2] shadow-md transition hover:bg-[#2F3934]"
                >
                  Buat Daftar Nama Tamu
                </button>
              </div>
            </div>

            {/* Output Card: Daftar Nama Tamu Table */}
            <div className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-[0_12px_32px_-20px_rgba(30,36,33,0.18)] sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="font-cormorant text-[26px] font-bold text-[#1E2421]">
                  Daftar Nama Tamu
                </h3>
                {generatedRows.length > 0 && (
                  <span className="font-jakarta rounded-full bg-[#FAF6EE] px-3 py-1 text-xs font-semibold text-[#8E6F3A] ring-1 ring-[#DFD7C8]">
                    {generatedRows.length} tamu siap dikirim
                  </span>
                )}
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#E5DDD0]">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-[#1E2421] text-[#F6EFE2]">
                    <tr>
                      <th className="w-12 border-r border-white/10 px-3.5 py-3 text-xs font-semibold uppercase tracking-wider text-[#DFC38D]">
                        No
                      </th>
                      <th className="border-r border-white/10 px-3.5 py-3 text-xs font-semibold uppercase tracking-wider text-[#DFC38D]">
                        Tamu
                      </th>
                      <th className="w-[310px] px-3.5 py-3 text-xs font-semibold uppercase tracking-wider text-[#DFC38D]">
                        Opsi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE9DD]">
                    {generatedRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-8 text-center text-xs text-[#7A7E7B]"
                        >
                          Belum ada daftar tamu. Masukkan nama tamu di atas lalu klik{' '}
                          <strong className="text-[#1E2421]">Buat Daftar Nama Tamu</strong>.
                        </td>
                      </tr>
                    ) : (
                      generatedRows.map((row, idx) => (
                        <tr
                          key={row.id}
                          className="transition odd:bg-white even:bg-[#FAF8F4] hover:bg-[#F5EFE2]/70"
                        >
                          <td className="border-r border-[#EFE9DD] px-3.5 py-3 text-xs font-semibold text-[#7A7E7B]">
                            {idx + 1}
                          </td>
                          <td className="border-r border-[#EFE9DD] px-3.5 py-3 font-semibold text-[#1E2421]">
                            {row.name}
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <a
                                href={row.waHref}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
                              >
                                <MessageCircle className="h-3 w-3" />
                                Kirim
                              </a>
                              <a
                                href={row.fbHref}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-[#2E5288] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#24406B]"
                              >
                                <Facebook className="h-3 w-3" />
                                Kirim
                              </a>
                              <button
                                type="button"
                                onClick={() => handleCopy(`link-${row.id}`, row.url)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#1E2421] px-2.5 py-1.5 text-[11px] font-semibold text-[#F6EFE2] transition hover:bg-[#2F3934]"
                              >
                                {copiedId === `link-${row.id}` ? (
                                  <Check className="h-3 w-3 text-[#DFC38D]" />
                                ) : (
                                  <Copy className="h-3 w-3 text-[#DFC38D]" />
                                )}
                                {copiedId === `link-${row.id}` ? 'Copied' : 'Link'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopy(`text-${row.id}`, row.fullText)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#C9A96E] px-2.5 py-1.5 text-[11px] font-bold text-[#1E2421] transition hover:bg-[#DEC087]"
                              >
                                {copiedId === `text-${row.id}` ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Share2 className="h-3 w-3" />
                                )}
                                {copiedId === `text-${row.id}` ? 'Copied' : 'Text'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteRow(row.id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1.5 text-[11px] font-semibold text-red-700 transition hover:bg-red-600 hover:text-white"
                              >
                                <Trash2 className="h-3 w-3" />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Formal Gold Divider + Closing Blessing */}
            <div className="pt-3 text-center">
              <div className="mb-4 flex items-center justify-center gap-4">
                <span className="h-[1px] w-16 bg-gradient-to-r from-transparent to-[#C9A96E] sm:w-28" />
                <span className="text-xs text-[#9A7B48]">✦</span>
                <span className="h-[1px] w-16 bg-gradient-to-l from-transparent to-[#C9A96E] sm:w-28" />
              </div>
              <p className="font-cormorant text-[22px] font-bold text-[#1E2421]">
                Terima kasih telah memilih {settings?.shortName || 'Momenta Photobooth'}.
              </p>
              <p className="font-jakarta mt-1 text-xs leading-relaxed text-[#636965] sm:text-[13px]">
                Semoga pernikahan Anda Barakah dan menjadi keluarga yang Sakinah, Mawaddah, Warahmah. Aamiin.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Formal Luxury Momenta Footer */}
      <footer className="mt-auto border-t-2 border-[#C9A96E]/50 bg-[#1E2421] px-4 py-8 text-center text-[#F6EFE2]">
        <div className="mx-auto flex max-w-3xl flex-col items-center">
          <MomentaLogo variant="cream" className="h-11 w-auto" />
          <p className="font-cormorant mt-2.5 text-lg font-bold text-[#F3EDE1]">
            {settings?.brandName || 'Momenta Photobooth & Videobooth'}
          </p>
          <p className="font-jakarta mt-1 text-[11px] text-[#C7C2B8]">
            © {new Date().getFullYear()} {settings?.shortName || 'Momenta Photobooth'} — Portal Pengantin Resmi
          </p>
        </div>
      </footer>

      {/* YouTube Shorts Tutorial Modal */}
      {showTutorialModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setShowTutorialModal(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#C9A96E]/50 bg-[#1E2421] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-[#F6EFE2]">
              <span className="font-jakarta text-sm font-bold text-[#DFC38D]">
                🎥 Tutorial Pengisian Nama Tamu
              </span>
              <button
                type="button"
                onClick={() => setShowTutorialModal(false)}
                className="cursor-pointer rounded-full p-1 text-white/80 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-[9/16] max-h-[75vh] w-full bg-black">
              <iframe
                src={tutorialEmbed.src}
                title="Tutorial Pengisian Nama Tamu"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                className="h-full w-full border-0"
              />
            </div>
            <div className="flex items-center justify-between px-4 py-3 text-xs text-white/75">
              <a
                href={tutorialYoutubeUrl}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#DFC38D]"
              >
                Buka langsung di YouTube
              </a>
              <button
                type="button"
                onClick={() => setShowTutorialModal(false)}
                className="cursor-pointer rounded-lg bg-[#C9A96E] px-3.5 py-1.5 font-bold text-[#1E2421] hover:bg-[#DEC087]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
