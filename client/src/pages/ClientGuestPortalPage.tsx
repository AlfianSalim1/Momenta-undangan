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
      <div className="flex min-h-screen flex-col items-center justify-center bg-white text-[#423F3F]">
        <MomentaLogo variant="dark" className="h-16 w-auto animate-pulse" />
        <p className="mt-3 text-sm text-neutral-500">Memuat halaman Kirim Undangan...</p>
      </div>
    );
  }

  if (notFound || !invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center text-[#423F3F]">
        <MomentaLogo variant="dark" className="h-16 w-auto" />
        <h1 className="mt-5 text-2xl font-bold text-[#6D2956]">Undangan Tidak Ditemukan</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Pastikan parameter <code>?id=nama-undangan</code> pada link Anda sudah benar.
        </p>
        <Link
          to="/"
          className="mt-5 rounded-lg bg-[#6D2956] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#EE629B]"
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

  return (
    <div
      className="flex min-h-screen flex-col bg-white text-[#423F3F]"
      style={{ fontFamily: "'Inria Sans', system-ui, sans-serif" }}
    >
      {/* Top Header matching einve.net/kirim-undangan */}
      <header className="mx-auto w-full max-w-[1120px] px-4 pb-6 pt-10 text-center">
        <div className="mb-3 flex justify-center">
          <MomentaLogo variant="dark" className="h-12 w-auto sm:h-14" />
        </div>
        <h1
          className="text-[20px] font-bold uppercase tracking-[0.22em] text-[#6D2956] sm:text-[26px]"
          style={{ fontFamily: "'Inria Serif', Georgia, serif" }}
        >
          KIRIM UNDANGAN UNTUK PARA TAMU
        </h1>
        <p
          className="mt-1 text-[44px] leading-tight text-[#C73866] sm:text-[58px]"
          style={{ fontFamily: "'Great Vibes', cursive" }}
        >
          Website Undangan
        </p>
        <p className="mt-1 text-sm font-semibold text-[#6D2956]">
          {invitation.coupleTitle}
        </p>

        {/* Pink squared decorative divider matching screenshot */}
        <div className="mx-auto my-5 h-[5px] w-full max-w-[440px] border-y-2 border-dashed border-[#FF98B7]" />

        {/* YouTube Tutorial Quick Bar */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowTutorialModal(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#FFDFDF] px-4 py-2 text-xs font-bold text-[#6D2956] transition hover:bg-[#EE629B] hover:text-white sm:text-sm"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Tonton Video Tutorial Pengisian Nama Tamu
          </button>
          <a
            href={tutorialYoutubeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D5DF] px-3.5 py-2 text-xs font-medium text-[#6D2956] hover:bg-[#FFF5F7]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Buka di YouTube
          </a>
        </div>
      </header>

      {/* Main 2-Column Container (25% Left Sidebar Accordions + 75% Right Generator) */}
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 pb-12 pt-2">
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          {/* LEFT COLUMN (25%): Heading + 4 Collapsible Accordions */}
          <aside className="w-full rounded-[10px] bg-white px-2 py-2 md:w-[27%]">
            <h2
              className="mb-4 text-[18px] font-bold leading-snug text-[#6D2956]"
              style={{ fontFamily: "'Inria Serif', Georgia, serif" }}
            >
              Kirim Undangan Untuk Para Tamu Spesial.
            </h2>

            <div className="space-y-4">
              {SIDEBAR_ACCORDIONS.map((acc, idx) => {
                const isOpen = openAccordion === idx;
                return (
                  <div key={acc.title} className="overflow-hidden rounded-[6px]">
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : idx)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-3 text-left text-[14px] font-medium leading-[20px] transition ${
                        isOpen
                          ? 'bg-[#F1F1F1] text-[#F82767]'
                          : 'bg-[#F1F1F1] text-[#292828] hover:text-[#6D2956]'
                      }`}
                    >
                      <span>{acc.title}</span>
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="bg-[#E3E3E3] px-3.5 py-3 text-[13px] leading-relaxed text-[#292828]/80">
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

          {/* RIGHT COLUMN (75%): Form Card + Output Table Card */}
          <div className="w-full space-y-6 md:w-[73%]">
            <p className="text-center text-[14px] font-semibold leading-relaxed text-[#423F3F] sm:text-[16px]">
              Buat undangan jadi lebih ekslusif dan personal di setiap undangan yang akan dikirimkan.
              <br />
              Silahkan Generate Link nya di bawah ini:
            </p>

            {/* Main Generator Card */}
            <div className="rounded-[10px] border border-[#DEE2E6] bg-white p-5 shadow-xs sm:p-6">
              {/* Row 1: Guest Name Header + Query Param Dropdown ("Pilih: to / dear / kepada") */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <label
                    htmlFor="contact-textarea"
                    className="block text-[15px] font-semibold text-[#212529]"
                  >
                    Silahkan Masukan Nama Tamu
                  </label>
                  <p className="mt-1 text-[13px] text-[#555]">
                    * Gunakan baris baru (
                    <kbd className="rounded bg-[#212529] px-1.5 py-0.5 text-[11px] text-white">
                      ↵
                    </kbd>
                    ) untuk memisahkan nama yang akan Anda undang.
                  </p>
                </div>

                <div className="w-full sm:w-[115px]">
                  <label
                    htmlFor="param-select"
                    className="mb-1 block text-[13px] font-medium text-[#212529]"
                  >
                    Pilih
                  </label>
                  <select
                    id="param-select"
                    value={paramKey}
                    onChange={(e) =>
                      setParamKey(e.target.value as 'to' | 'dear' | 'kepada')
                    }
                    className="w-full cursor-pointer rounded-[6px] border border-[#CED4DA] bg-white px-3 py-2 text-[14px] text-[#212529] outline-none focus:border-[#6D2956]"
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
                placeholder="Nama Tamu"
                className="mt-3 w-full rounded-[6px] border border-[#CED4DA] p-3 text-[14px] text-[#212529] outline-none focus:border-[#6D2956]"
              />

              {/* Message Template Header */}
              <div className="mt-5">
                <label
                  htmlFor="message-textarea"
                  className="block text-[15px] font-semibold text-[#212529]"
                >
                  Silahkan Masukan Text Pengantar
                </label>
                <p className="mt-1 text-[13px] text-[#555]">
                  * Isikan text ini <strong>[link-undangan]</strong> pada text pengantar agar otomatis tercantumkan link ke halaman undangan.
                </p>
                <p className="mt-0.5 text-[13px] text-[#555]">
                  * Anda juga bisa menggunakan <strong>[nama]</strong> untuk menyertakan nama yang Anda undang.
                </p>
              </div>

              {/* 5 Exact Preset Buttons: Formal | Muslim | Nasrani | Hindu | English */}
              <div className="mt-4">
                <p className="mb-2 text-[14px] font-semibold text-[#212529]">
                  Pilih Ucapan Text Pengantar
                </p>
                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                  {(['Formal', 'Muslim', 'Nasrani', 'Hindu', 'English'] as PresetKey[]).map(
                    (preset) => {
                      const isActive = activePreset === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleSelectPreset(preset)}
                          className={`cursor-pointer rounded-[6px] px-3 py-2 text-[14px] font-medium transition sm:px-4 sm:text-[15px] ${
                            isActive
                              ? 'bg-[#EE629B] text-white shadow-xs'
                              : 'bg-[#FFDFDF] text-[#6D2956] hover:bg-[#EE629B] hover:text-white'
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
                rows={13}
                value={messageTemplate}
                onChange={(e) => setMessageTemplate(e.target.value)}
                placeholder="Masukan kata pengantar"
                className="mt-4 w-full rounded-[6px] border border-[#CED4DA] p-3 text-[14px] leading-relaxed text-[#212529] outline-none focus:border-[#6D2956]"
              />

              {/* Centered Generate Button */}
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={handleGenerateList}
                  className="cursor-pointer rounded-[6px] bg-[#6D2956] px-6 py-2.5 text-[15px] font-semibold text-white shadow-sm transition hover:bg-[#EE629B]"
                >
                  Buat Daftar Nama Tamu
                </button>
              </div>
            </div>

            {/* Output Card: Daftar Nama Tamu Table */}
            <div className="rounded-[10px] border border-[#DEE2E6] bg-white p-5 shadow-xs sm:p-6">
              <h3 className="mb-4 text-[22px] font-bold text-[#212529]">
                Daftar Nama Tamu
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-[#DEE2E6] text-left text-[14px]">
                  <thead className="bg-[#212529] text-white">
                    <tr>
                      <th className="w-12 border border-[#32383E] px-3 py-2.5 font-semibold">
                        No
                      </th>
                      <th className="border border-[#32383E] px-3 py-2.5 font-semibold">
                        Tamu
                      </th>
                      <th className="w-[290px] border border-[#32383E] px-3 py-2.5 font-semibold">
                        Opsi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {generatedRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-6 text-center text-[13px] text-neutral-400"
                        >
                          Belum ada daftar tamu. Masukkan nama tamu di atas lalu klik{' '}
                          <strong>Buat Daftar Nama Tamu</strong>.
                        </td>
                      </tr>
                    ) : (
                      generatedRows.map((row, idx) => (
                        <tr
                          key={row.id}
                          className="border-b border-[#DEE2E6] odd:bg-white even:bg-[#F8F9FA]"
                        >
                          <td className="border border-[#DEE2E6] px-3 py-2.5 font-medium">
                            {idx + 1}
                          </td>
                          <td className="border border-[#DEE2E6] px-3 py-2.5 font-semibold text-[#212529]">
                            {row.name}
                          </td>
                          <td className="border border-[#DEE2E6] px-2.5 py-2">
                            <div className="flex flex-wrap items-center gap-1">
                              <a
                                href={row.waHref}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-[4px] bg-[#198754] px-2 py-1 text-[11px] font-semibold text-white transition hover:opacity-80"
                              >
                                <MessageCircle className="h-3 w-3" />
                                Kirim
                              </a>
                              <a
                                href={row.fbHref}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-[4px] bg-[#0d6efd] px-2 py-1 text-[11px] font-semibold text-white transition hover:opacity-80"
                              >
                                <Facebook className="h-3 w-3" />
                                Kirim
                              </a>
                              <button
                                type="button"
                                onClick={() => handleCopy(`link-${row.id}`, row.url)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] bg-black px-2 py-1 text-[11px] font-semibold text-white transition hover:opacity-80"
                              >
                                {copiedId === `link-${row.id}` ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                                {copiedId === `link-${row.id}` ? 'Copied' : 'Link'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopy(`text-${row.id}`, row.fullText)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] bg-[#ffc107] px-2 py-1 text-[11px] font-semibold text-white transition hover:opacity-80"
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
                                className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] bg-[#dc3545] px-2 py-1 text-[11px] font-semibold text-white transition hover:opacity-80"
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

            {/* Bottom Pink Divider + Closing Blessing */}
            <div className="pt-4 text-center">
              <div className="mx-auto mb-5 h-[5px] w-full max-w-[360px] border-y-2 border-dashed border-[#FF98B7]" />
              <p className="text-[15px] font-semibold text-[#423F3F]">
                Terima kasih telah memilih produk kami.
              </p>
              <p className="mt-1 text-[14px] text-[#423F3F]">
                Semoga pernikahan Anda Barakah dan menjadi keluarga yang Sakinah, Mawaddah, Warahmah. Aamiin
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Plum Footer Bar branded Momenta Photobooth */}
      <footer className="mt-auto bg-[#6D2956] px-4 py-4 text-center text-[13px] text-white">
        Copyright {settings?.brandName || 'Momenta Photobooth & Videobooth'} © {new Date().getFullYear()} — All Rights Reserved
      </footer>

      {/* YouTube Shorts Tutorial Modal */}
      {showTutorialModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setShowTutorialModal(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl bg-[#1E2421] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white">
              <span className="text-sm font-bold">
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
            <div className="flex items-center justify-between px-4 py-2.5 text-xs text-white/75">
              <a
                href={tutorialYoutubeUrl}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-white"
              >
                Buka langsung di YouTube
              </a>
              <button
                type="button"
                onClick={() => setShowTutorialModal(false)}
                className="cursor-pointer rounded-lg bg-[#EE629B] px-3 py-1 font-semibold text-white"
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
