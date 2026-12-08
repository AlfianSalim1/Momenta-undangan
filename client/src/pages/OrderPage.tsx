import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Heart,
  Lock,
  MessageCircle,
  Music,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { api } from '../utils/api';
import { THEME_LIST, getThemePreset } from '../data/themePresets';
import {
  DEFAULT_LOVE_STORY,
  getPackageCapabilities,
  normalizePackageTier,
} from '../data/packageRules';
import { MomentaLogo } from '../components/MomentaLogo';
import { PhoneMockup } from '../components/PhoneMockup';
import { buildInvitationUrl } from '../utils/assets';
import { buildAdminImportUrl, formatRupiah } from '../utils/orderSync';
import type {
  BrandSettings,
  CatalogItem,
  EventItem,
  GiftAccount,
  InvitationData,
  LoveStoryItem,
  OrderRecord,
} from '../types';

function createInitialOrderDraft(themeId: string): Partial<InvitationData> {
  const isBirthday = themeId.startsWith('birthday-');
  const isKhitan = themeId.startsWith('khitan-');
  const eventType: InvitationData['eventType'] = isBirthday
    ? 'birthday'
    : isKhitan
    ? 'khitan'
    : 'wedding';

  return {
    slug: '',
    themeId,
    eventType,
    isDemo: false,
    coverSubtitleTop: isBirthday
      ? 'Happy Birthday'
      : isKhitan
      ? 'Walimatul Khitan'
      : 'The Wedding Of',
    coverSubtitleTagline: isBirthday
      ? 'You are warmly invited to celebrate a sweet milestone'
      : isKhitan
      ? 'Dengan memohon rahmat & ridho Allah SWT'
      : 'We invited you to celebrate our wedding',
    coupleTitle: '',
    eventDateDisplay: 'Sabtu, 28 November 2027',
    eventIsoDate: '2027-11-28T10:00:00+07:00',
    introHeading: isBirthday
      ? 'Birthday Star'
      : isKhitan
      ? 'Tasyakuran Khitanan'
      : 'Kedua Mempelai',
    introQuote:
      '"Setiap kisah memiliki awal. Inilah awal perjalanan kami untuk melangkah bersama, saling menemani dalam setiap bab kehidupan."',
    person1: {
      name: '',
      roleLabel: isBirthday ? 'Birthday Star' : 'Putri dari Keluarga',
      parents: 'Bapak ...\n&\nIbu ...',
      instagram: '',
      photo: '/images/couple-kebaya-1.jpg',
    },
    person2:
      eventType === 'wedding'
        ? {
            name: '',
            roleLabel: 'Putra dari Keluarga',
            parents: 'Bapak ...\n&\nIbu ...',
            instagram: '',
            photo: '/images/couple-kebaya-2.jpg',
          }
        : null,
    eventIntroText:
      'Bergabunglah bersama Kami menyaksikan sekaligus merayakan terbentuknya ikatan suci ini. Kami ingin Anda menjadi bagian dari hari istimewa kami.',
    events:
      eventType === 'wedding'
        ? [
            {
              title: 'Akad Nikah',
              date: 'Sabtu, 28 November 2027',
              time: 'Pukul 09.00 WIB - Selesai',
              venueName: 'KEDIAMAN MEMPELAI WANITA',
              address: '',
              mapsUrl: 'https://maps.google.com',
            },
            {
              title: 'Acara Resepsi',
              date: 'Sabtu, 28 November 2027',
              time: 'Pukul 11.00 WIB - Selesai',
              venueName: 'KEDIAMAN MEMPELAI WANITA',
              address: '',
              mapsUrl: 'https://maps.google.com',
            },
          ]
        : [
            {
              title: isBirthday ? 'Birthday Celebration' : 'Tasyakuran & Doa Bersama',
              date: 'Sabtu, 28 November 2027',
              time: 'Pukul 10.00 WIB - Selesai',
              venueName: 'LOKASI ACARA',
              address: '',
              mapsUrl: 'https://maps.google.com',
            },
          ],
    coverSlides: isBirthday
      ? ['/images/theme-birthday-blush.jpg']
      : isKhitan
      ? ['/images/theme-khitan-sky.jpg']
      : [
          '/images/couple-floral-cover.jpg',
          '/images/couple-kebaya-1.jpg',
          '/images/couple-kebaya-2.jpg',
        ],
    gallery: [
      '/images/couple-kebaya-1.jpg',
      '/images/couple-kebaya-2.jpg',
      '/images/couple-bw-1.jpg',
      '/images/couple-bw-2.jpg',
      '/images/couple-floral-cover.jpg',
      '/images/couple-rings-detail.jpg',
    ],
    verseText:
      '"Dan di antara tanda-tanda kekuasaan-Nya diciptakan-Nya untukmu pasangan hidup dari jenismu sendiri supaya kamu dapat ketenangan hati dan dijadikannya kasih sayang di antara kamu. Sesungguhnya yang demikian menjadi tanda-tanda kebesaran-Nya bagi orang-orang yang berpikir".',
    verseRef: 'Q.S. Ar-Rum: 21',
    closingBody:
      'Merupakan suatu kehormatan dan kebahagiaan bagi kami sekeluarga apabila Bapak/Ibu/Saudara/i {guestName} berkenan hadir untuk memberikan doa restu kepada kedua mempelai. Atas kehadiran serta doa restu, kami ucapkan terima kasih.',
    closingSignOff: 'Sampai Jumpa di Hari Bahagia Kami,',
    musicUrl: '',
    musicPreset: isBirthday ? 'music-box' : isKhitan ? 'soft-serenade' : 'romantic-piano',
    enableGift: false,
    gifts: [],
    enableLoveStory: false,
    loveStory: DEFAULT_LOVE_STORY,
  };
}

export const OrderPage: React.FC = () => {
  const { themeId: routeThemeId } = useParams<{ themeId?: string }>();
  const [searchParams] = useSearchParams();
  const initialTheme = routeThemeId || 'sage-classic';
  const initialPaket = searchParams.get('paket') || 'gold';

  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedPackageId, setSelectedPackageId] = useState(initialPaket);
  const [selectedBank, setSelectedBank] = useState('Bank BCA');
  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [draft, setDraft] = useState<Partial<InvitationData>>(() =>
    createInitialOrderDraft(initialTheme)
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [packageNotice, setPackageNotice] = useState<string | null>(null);
  const [copiedBank, setCopiedBank] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<{
    order: OrderRecord;
    invitation: InvitationData;
    waUrl: string;
  } | null>(null);

  useEffect(() => {
    document.title = 'Pemesanan Undangan Digital — Momenta Photobooth';
    window.scrollTo(0, 0);
    api
      .getCatalog()
      .then((res) => {
        setSettings(res.settings);
        setCatalogItems(res.items);
        if (res.settings.paymentAccounts?.length) {
          setSelectedBank(res.settings.paymentAccounts[0].bank);
        }
        if (
          res.settings.packages?.length &&
          !res.settings.packages.some((p) => p.id === initialPaket)
        ) {
          setSelectedPackageId(res.settings.packages[0].id);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [initialPaket]);

  const activeTheme = useMemo(
    () => getThemePreset(draft.themeId || initialTheme),
    [draft.themeId, initialTheme]
  );

  const activePackage = useMemo(() => {
    const list = settings?.packages || [];
    return list.find((p) => p.id === selectedPackageId) || list[0] || null;
  }, [settings, selectedPackageId]);

  const capabilities = useMemo(
    () => getPackageCapabilities(selectedPackageId),
    [selectedPackageId]
  );

  const handleSelectPackage = (pkgId: string, notice?: string) => {
    const tier = normalizePackageTier(pkgId);
    const caps = getPackageCapabilities(tier);
    setSelectedPackageId(tier);
    setDraft((prev) => {
      const nextThemeId =
        !caps.allowAnimasiThemes && prev.themeId?.startsWith('animasi-')
          ? 'sage-classic'
          : prev.themeId;
      return {
        ...prev,
        packageTier: tier,
        themeId: nextThemeId,
        showGallery: caps.allowGallery,
        showInstagram: caps.allowInstagram,
        showCalendar: caps.allowCalendar,
        enableGift: caps.allowGift ? Boolean(prev.enableGift) : false,
        enableLoveStory: caps.allowLoveStory ? true : false,
        loveStory:
          caps.allowLoveStory && (!prev.loveStory || prev.loveStory.length === 0)
            ? DEFAULT_LOVE_STORY
            : prev.loveStory,
      };
    });
    if (notice) {
      setPackageNotice(notice);
      window.setTimeout(() => setPackageNotice(null), 4000);
    }
  };

  const updateLoveStoryItem = (index: number, key: keyof LoveStoryItem, value: string) => {
    setDraft((prev) => {
      const next = [...(prev.loveStory || [])];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, loveStory: next };
    });
  };

  const activeCatalogItem = useMemo(
    () => catalogItems.find((c) => c.themeId === (draft.themeId || initialTheme)) || null,
    [catalogItems, draft.themeId, initialTheme]
  );

  // Live iPhone preview reflecting the buyer's real-time input!
  const liveMockupItem: CatalogItem = useMemo(() => {
    const coverImg =
      activeCatalogItem?.preview?.coverImage ||
      draft.coverSlides?.[0] ||
      '/images/couple-floral-cover.jpg';
    return {
      id: activeCatalogItem?.id || 'preview',
      label: activeCatalogItem?.label || 'Custom',
      subtitle: activeTheme.name,
      category: activeTheme.category,
      subcategory: '',
      themeId: activeTheme.id,
      demoSlug: activeCatalogItem?.demoSlug || 'nadia-rafi',
      isNew: false,
      featured: false,
      visible: true,
      order: 1,
      preview: {
        coupleTitle: draft.coupleTitle?.trim() || 'Nama Pasangan',
        coverSubtitleTop: draft.coverSubtitleTop || 'The Wedding Of',
        coverSubtitleTagline: draft.coverSubtitleTagline || '',
        eventDateDisplay: draft.eventDateDisplay || 'Sabtu, 28 November 2027',
        coverImage: coverImg,
        eventType: draft.eventType || 'wedding',
      },
    };
  }, [activeCatalogItem, activeTheme, draft]);

  const handleCopyAccount = (bankKey: string, accNumber: string) => {
    navigator.clipboard?.writeText(accNumber).catch(() => {});
    setCopiedBank(bankKey);
    window.setTimeout(() => setCopiedBank(null), 2000);
  };

  const updateEvent = (index: number, key: keyof EventItem, value: string) => {
    setDraft((prev) => {
      const next = [...(prev.events || [])];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, events: next };
    });
  };

  const updateGift = (index: number, key: keyof GiftAccount, value: string) => {
    setDraft((prev) => {
      const next = [...(prev.gifts || [])];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, gifts: next };
    });
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!customerName.trim()) {
      setErrorMsg('Mohon isi Nama Pemesan terlebih dahulu.');
      return;
    }
    if (!customerWhatsapp.trim()) {
      setErrorMsg('Mohon isi Nomor WhatsApp aktif Anda.');
      return;
    }
    if (!draft.coupleTitle?.trim()) {
      setErrorMsg('Mohon isi Nama Pasangan / Judul Acara.');
      return;
    }

    setSubmitting(true);
    try {
      const pkgName = activePackage?.name || 'Paket Gold';
      const pkgPrice = activePackage?.price || 109000;
      const tier = normalizePackageTier(activePackage?.id || selectedPackageId);
      const caps = getPackageCapabilities(tier);
      const themeCover =
        activeCatalogItem?.preview?.coverImage ||
        draft.coverSlides?.[0] ||
        '/images/couple-floral-cover.jpg';

      const payloadDraft: Partial<InvitationData> = {
        ...draft,
        themeId: activeTheme.id,
        packageTier: tier,
        showGallery: caps.allowGallery,
        showInstagram: caps.allowInstagram,
        showCalendar: caps.allowCalendar,
        enableGift: caps.allowGift ? Boolean(draft.enableGift) : false,
        gifts: caps.allowGift ? draft.gifts || [] : [],
        enableLoveStory: caps.allowLoveStory ? Boolean(draft.enableLoveStory) : false,
        loveStory: caps.allowLoveStory && draft.enableLoveStory ? draft.loveStory || [] : [],
        coverSlides: draft.coverSlides?.length ? draft.coverSlides : [themeCover],
      };

      const { order, invitation } = await api.createOrder({
        customerName: customerName.trim(),
        customerWhatsapp: customerWhatsapp.trim(),
        themeId: activeTheme.id,
        themeName: activeTheme.name,
        packageId: activePackage?.id || 'gold',
        packageName: pkgName,
        totalPrice: pkgPrice,
        selectedBank,
        notes: notes.trim(),
        invitationDraft: payloadDraft,
      });

      const chosenAccount = settings?.paymentAccounts?.find((a) => a.bank === selectedBank);
      const adminWa = (settings?.whatsappNumber || '6281234567890').replace(/[^0-9]/g, '');
      const syncLink = buildAdminImportUrl(order);

      const eventsSummary = (invitation.events || [])
        .map((ev) => `• ${ev.title}: ${ev.date} (${ev.time}) — ${ev.venueName}${ev.address ? `, ${ev.address}` : ''}`)
        .join('\n');

      const waMessage = [
        `*PESANAN UNDANGAN DIGITAL — ${(settings?.shortName || 'MOMENTA PHOTOBOOTH').toUpperCase()}*`,
        `Kode Pesanan: *${order.orderCode}*`,
        ``,
        `*Detail Pemesan*`,
        `• Nama: ${order.customerName}`,
        `• WhatsApp: ${order.customerWhatsapp}`,
        ``,
        `*Tema & Paket*`,
        `• Tema: ${order.themeName}`,
        `• Paket: ${order.packageName}`,
        `• Total Harga: *${formatRupiah(order.totalPrice)}*`,
        `• Rekening Tujuan: ${selectedBank} (${chosenAccount?.accountNumber || 'xxxx'} a.n. ${chosenAccount?.accountHolder || 'Momenta Photobooth'})`,
        ``,
        `*Data Undangan*`,
        `• Judul / Pasangan: ${invitation.coupleTitle}`,
        `• Link URL: /u/${invitation.slug}`,
        `• Tanggal Acara: ${invitation.eventDateDisplay}`,
        `• Profil 1: ${invitation.person1?.name || '-'}`,
        invitation.person2 ? `• Profil 2: ${invitation.person2.name || '-'}` : null,
        eventsSummary ? `\n*Jadwal Acara*\n${eventsSummary}` : null,
        order.notes ? `\n*Catatan:* ${order.notes}` : null,
        ``,
        `Saya akan segera mengirimkan bukti transfer & foto undangan. Terima kasih!`,
        ``,
        `---`,
        `[Link Sinkronisasi Admin Studio]:`,
        syncLink,
      ]
        .filter((line) => line !== null)
        .join('\n');

      const waUrl = `https://wa.me/${adminWa}?text=${encodeURIComponent(waMessage)}`;

      setCompletedOrder({ order, invitation, waUrl });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F6F1] text-[#1E2421]">
      {/* Formal Top Header */}
      <header className="border-b-2 border-[#C9A96E]/60 bg-[#1E2421] text-[#F8F6F1]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <MomentaLogo variant="cream" className="h-9 w-auto sm:h-10" />
            <div className="hidden sm:block">
              <p className="font-cormorant text-[17px] font-bold leading-none text-[#F3EDE1]">
                {settings?.shortName || 'Momenta Photobooth'}
              </p>
              <p className="font-jakarta mt-0.5 text-[10px] uppercase tracking-[0.2em] text-[#C9A96E]">
                Formulir Pemesanan Resmi
              </p>
            </div>
          </Link>

          <Link
            to="/"
            className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-[#F5ECD9] transition hover:border-[#C9A96E] hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Katalog
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {loading ? (
          <div className="rounded-2xl border border-[#E5DDD0] bg-white p-12 text-center text-sm text-[#636965]">
            Memuat formulir pemesanan...
          </div>
        ) : completedOrder ? (
          /* ============================================================
             ORDER SUCCESS & PAYMENT INSTRUCTIONS SCREEN
             ============================================================ */
          <div className="mx-auto max-w-2xl rounded-3xl border border-[#D8CCB7] bg-white p-6 shadow-lg sm:p-10">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <p className="font-jakarta mt-4 text-[11px] font-bold uppercase tracking-[0.22em] text-[#9A7B48]">
                Pesanan Tercatat &amp; Tersinkronisasi
              </p>
              <h1 className="font-cormorant mt-1 text-[34px] font-bold leading-tight text-[#1E2421] sm:text-[40px]">
                Terima Kasih, {completedOrder.order.customerName}!
              </h1>
              <p className="font-jakarta mt-2 text-sm text-[#5C625E]">
                Draft undangan <strong>{completedOrder.invitation.coupleTitle}</strong> sudah otomatis tersinkron ke sistem Admin Studio Momenta. Silakan selesaikan pembayaran dan kirim konfirmasi melalui WhatsApp Admin.
              </p>
            </div>

            {/* Order Summary Box */}
            <div className="mt-7 rounded-2xl border border-[#E7E0D3] bg-[#FAF8F4] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DDD0] pb-3">
                <span className="font-jakarta text-xs font-semibold uppercase tracking-wider text-[#7A7E7B]">
                  Kode Pesanan
                </span>
                <span className="font-jakarta rounded-full bg-[#1E2421] px-3.5 py-1 text-xs font-bold tracking-wider text-[#DFC38D]">
                  {completedOrder.order.orderCode}
                </span>
              </div>

              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#636965]">Tema Dipilih</span>
                  <span className="font-semibold">{completedOrder.order.themeName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#636965]">Paket</span>
                  <span className="font-semibold">{completedOrder.order.packageName}</span>
                </div>
                <div className="flex justify-between border-t border-[#E5DDD0] pt-2.5 text-base">
                  <span className="font-semibold">Total Pembayaran</span>
                  <span className="font-cormorant text-[26px] font-bold text-[#1E2421]">
                    {formatRupiah(completedOrder.order.totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Rekening Transfer Box */}
            <div className="mt-5 rounded-2xl border border-[#C9A96E]/60 bg-[#1E2421] p-5 text-[#F6EFE2]">
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9BC84]">
                Rekening Pembayaran Admin
              </p>
              <div className="mt-3 space-y-2.5">
                {(settings?.paymentAccounts || []).map((acc, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                  >
                    <div>
                      <p className="font-jakarta text-xs font-bold text-[#D9BC84]">{acc.bank}</p>
                      <p className="font-jakarta text-base font-bold tracking-wider text-white">
                        {acc.accountNumber}
                      </p>
                      <p className="font-jakarta text-[11px] text-white/70">
                        a.n. {acc.accountHolder}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyAccount(`done-${idx}`, acc.accountNumber)}
                      className="font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#C9A96E] px-3 py-1.5 text-xs font-bold text-[#1E2421] transition hover:bg-[#DEC087]"
                    >
                      {copiedBank === `done-${idx}` ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Salin
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={completedOrder.waUrl}
                target="_blank"
                rel="noreferrer"
                className="font-jakarta inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Kirim Konfirmasi ke WA Admin
              </a>
              <a
                href={buildInvitationUrl(completedOrder.invitation.slug)}
                target="_blank"
                rel="noreferrer"
                className="font-jakarta inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4CCB8] bg-[#FAF8F4] px-5 py-3.5 text-sm font-semibold text-[#1E2421] transition hover:border-[#1E2421]"
              >
                <ExternalLink className="h-4 w-4" />
                Preview Draft
              </a>
            </div>
          </div>
        ) : (
          /* ============================================================
             SYNCHRONIZED ORDER FORM + LIVE PAYMENT SUMMARY
             ============================================================ */
          <div>
            <div className="mb-8 text-center">
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A7B48]">
                Formulir Pemesanan &amp; Pembuatan Undangan
              </p>
              <h1 className="font-cormorant mt-1 text-[34px] font-bold text-[#1E2421] sm:text-[44px]">
                Pesan Undangan Digital Anda
              </h1>
              <p className="font-jakarta mx-auto mt-1 max-w-2xl text-xs text-[#636965] sm:text-sm">
                Data yang Anda isi di halaman ini langsung tersinkronisasi otomatis ke halaman <strong>Buat Undangan Klien Baru</strong> di sistem Momenta Photobooth untuk mempercepat pengerjaan.
              </p>
            </div>

            <form
              onSubmit={handleSubmitOrder}
              className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12"
            >
              {/* LEFT COLUMN: FORM FIELDS (SYNCHRONIZED WITH ADMIN STUDIO) */}
              <div className="space-y-6 lg:col-span-7">
                {/* 1. Package & Pricing Selection */}
                <section className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs sm:p-6">
                  <h2 className="font-cormorant flex items-center gap-2 text-[24px] font-bold text-[#1E2421]">
                    <Sparkles className="h-5 w-5 text-[#B08D57]" />
                    1. Pilih Paket &amp; Harga
                  </h2>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {(settings?.packages || []).map((pkg) => {
                      const selected = selectedPackageId === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => handleSelectPackage(pkg.id)}
                          className={`flex cursor-pointer flex-col rounded-xl border p-3.5 text-left transition ${
                            selected
                              ? 'border-[#1E2421] bg-[#1E2421] text-[#F6EFE2] shadow-md'
                              : 'border-[#E5DDD0] bg-[#FAF8F4] text-[#1E2421] hover:border-[#C9A96E]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-jakarta text-xs font-bold">{pkg.name}</span>
                            {pkg.badge && (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                                  selected
                                    ? 'bg-[#C9A96E] text-[#1E2421]'
                                    : 'bg-[#EFE8DA] text-[#8E6F3A]'
                                }`}
                              >
                                {pkg.badge}
                              </span>
                            )}
                          </div>
                          <span className="font-cormorant mt-2 text-[26px] font-bold leading-none">
                            {formatRupiah(pkg.price)}
                          </span>
                          <span
                            className={`font-jakarta mt-1 text-[11px] ${
                              selected ? 'text-[#D9BC84]' : 'text-[#7A7E7B]'
                            }`}
                          >
                            {pkg.duration}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Package Feature Summary Pill Strip */}
                  {activePackage && (
                    <div className="mt-4 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] p-3.5">
                      <p className="font-jakarta text-[11px] font-bold uppercase tracking-wider text-[#8E6F3A]">
                        Fitur Aktif di {activePackage.name}:
                      </p>
                      <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {activePackage.features.map((feat, i) => (
                          <span
                            key={i}
                            className="font-jakarta flex items-center gap-1.5 text-[11.5px] text-[#3B413D]"
                          >
                            <Check className="h-3.5 w-3.5 shrink-0 text-[#748274]" />
                            {feat}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {packageNotice && (
                    <div className="font-jakarta mt-3 rounded-xl border border-[#C9A96E]/60 bg-[#FAF6EE] px-3.5 py-2 text-xs font-medium text-[#6B5022]">
                      {packageNotice}
                    </div>
                  )}
                </section>

                {/* 2. Buyer Contact */}
                <section className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs sm:p-6">
                  <h2 className="font-cormorant text-[24px] font-bold text-[#1E2421]">
                    2. Data Pemesan
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                        Nama Lengkap Pemesan *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Nama Anda"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E2421]"
                      />
                    </div>
                    <div>
                      <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                        Nomor WhatsApp Aktif *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="08xxxxxxxxxx"
                        value={customerWhatsapp}
                        onChange={(e) => setCustomerWhatsapp(e.target.value)}
                        className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E2421]"
                      />
                    </div>
                  </div>
                </section>

                {/* 3. Synchronized Invitation Setup */}
                <section className="space-y-4 rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs sm:p-6">
                  <h2 className="font-cormorant text-[24px] font-bold text-[#1E2421]">
                    3. Tema &amp; Detail Utama Undangan
                  </h2>

                  {/* Theme Grid */}
                  <div>
                    <label className="font-jakarta mb-2 block text-xs font-semibold text-[#4E5450]">
                      Pilih Tema Desain ({THEME_LIST.length} Pilihan)
                    </label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {THEME_LIST.map((t) => {
                        const selected = draft.themeId === t.id;
                        const lockedForSilver =
                          t.category === 'animasi' && !capabilities.allowAnimasiThemes;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              const matched = catalogItems.find((c) => c.themeId === t.id);
                              if (lockedForSilver) {
                                handleSelectPackage(
                                  'gold',
                                  `Tema animasi "${t.name}" membutuhkan Paket Gold/Platinum — paket otomatis ditingkatkan ke Paket Gold.`
                                );
                              }
                              setDraft((prev) => ({
                                ...prev,
                                themeId: t.id,
                                coverSlides: matched?.preview?.coverImage
                                  ? [matched.preview.coverImage, ...(prev.coverSlides || []).slice(1)]
                                  : prev.coverSlides,
                              }));
                            }}
                            className={`font-jakarta flex cursor-pointer items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                              selected
                                ? 'border-[#1E2421] bg-[#1E2421] font-semibold text-[#F6EFE2]'
                                : lockedForSilver
                                ? 'border-[#E5DDD0] bg-[#F4F1EA] text-[#7A7E7B] hover:border-[#C9A96E]'
                                : 'border-[#E5DDD0] bg-[#FAF8F4] text-[#1E2421] hover:border-[#C9A96E]'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-4 w-4 shrink-0 rounded-full border border-white/60"
                                style={{ backgroundColor: t.primaryBg }}
                              />
                              <span className="truncate">{t.name}</span>
                            </span>
                            {lockedForSilver && (
                              <Lock className="h-3 w-3 shrink-0 text-[#9A7B48]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                    <div>
                      <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                        Nama Pasangan / Judul Acara *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Yuni & Sury"
                        value={draft.coupleTitle || ''}
                        onChange={(e) => {
                          const title = e.target.value;
                          setDraft((prev) => ({
                            ...prev,
                            coupleTitle: title,
                            slug: title
                              .toLowerCase()
                              .replace(/[^a-z0-9\s-]/g, '')
                              .trim()
                              .replace(/\s+/g, '-'),
                          }));
                        }}
                        className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] px-3 py-2.5 text-sm outline-none focus:border-[#1E2421]"
                      />
                    </div>

                    <div>
                      <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                        Request Link URL (/u/...)
                      </label>
                      <input
                        type="text"
                        placeholder="yuni-sury"
                        value={draft.slug || ''}
                        onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                        className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] px-3 py-2.5 text-sm outline-none focus:border-[#1E2421]"
                      />
                    </div>

                    <div>
                      <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                        Jenis Acara
                      </label>
                      <select
                        value={draft.eventType || 'wedding'}
                        onChange={(e) => {
                          const t = e.target.value as InvitationData['eventType'];
                          setDraft((prev) => ({
                            ...prev,
                            eventType: t,
                            coverSubtitleTop:
                              t === 'birthday'
                                ? 'Happy Birthday'
                                : t === 'khitan'
                                ? 'Walimatul Khitan'
                                : t === 'aqiqah'
                                ? 'Tasyakuran Aqiqah'
                                : 'The Wedding Of',
                            person2:
                              t === 'wedding'
                                ? prev.person2 || {
                                    name: '',
                                    roleLabel: 'Putra dari Keluarga',
                                    parents: 'Bapak ...\n&\nIbu ...',
                                    instagram: '',
                                    photo: '/images/couple-kebaya-2.jpg',
                                  }
                                : null,
                          }));
                        }}
                        className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] px-3 py-2.5 text-sm outline-none focus:border-[#1E2421]"
                      >
                        <option value="wedding">Wedding (Pernikahan)</option>
                        <option value="birthday">Birthday (Ulang Tahun)</option>
                        <option value="khitan">Walimatul Khitan</option>
                        <option value="aqiqah">Tasyakuran Aqiqah</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                        Tanggal Acara (Teks Tampil)
                      </label>
                      <input
                        type="text"
                        placeholder="Sabtu, 28 November 2027"
                        value={draft.eventDateDisplay || ''}
                        onChange={(e) => setDraft({ ...draft, eventDateDisplay: e.target.value })}
                        className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] px-3 py-2.5 text-sm outline-none focus:border-[#1E2421]"
                      />
                    </div>
                    <div>
                      <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                        Tanggal &amp; Jam Countdown
                      </label>
                      <input
                        type="datetime-local"
                        value={(draft.eventIsoDate || '2027-11-28T10:00').slice(0, 16)}
                        onChange={(e) =>
                          setDraft({ ...draft, eventIsoDate: `${e.target.value}:00+07:00` })
                        }
                        className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] px-3 py-2.5 text-sm outline-none focus:border-[#1E2421]"
                      />
                    </div>
                  </div>
                </section>

                {/* 4. Profiles */}
                <section className="space-y-4 rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs sm:p-6">
                  <h2 className="font-cormorant flex items-center gap-2 text-[24px] font-bold text-[#1E2421]">
                    <Users className="h-5 w-5 text-[#B08D57]" />
                    4. Data Mempelai / Yang Berbahagia
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2.5 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] p-4">
                      <p className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#8E6F3A]">
                        {draft.eventType === 'wedding' ? 'Mempelai Wanita' : 'Profil Utama'}
                      </p>
                      <input
                        type="text"
                        placeholder="Nama Lengkap"
                        value={draft.person1?.name || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            person1: { ...draft.person1!, name: e.target.value },
                          })
                        }
                        className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                      />
                      <textarea
                        rows={3}
                        placeholder={'Putri dari Keluarga:\nBapak ...\n& Ibu ...'}
                        value={draft.person1?.parents || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            person1: { ...draft.person1!, parents: e.target.value },
                          })
                        }
                        className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white p-2.5 text-sm"
                      />
                      {capabilities.allowInstagram ? (
                        <input
                          type="text"
                          placeholder="Username Instagram (opsional)"
                          value={draft.person1?.instagram || ''}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              person1: { ...draft.person1!, instagram: e.target.value },
                            })
                          }
                          className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                        />
                      ) : (
                        <p className="font-jakarta flex items-center gap-1.5 text-[11px] text-[#8E6F3A]">
                          <Lock className="h-3 w-3" /> Link Instagram tersedia mulai Paket Gold
                        </p>
                      )}
                    </div>

                    {draft.person2 && (
                      <div className="space-y-2.5 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] p-4">
                        <p className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#8E6F3A]">
                          Mempelai Pria
                        </p>
                        <input
                          type="text"
                          placeholder="Nama Lengkap"
                          value={draft.person2.name || ''}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              person2: { ...draft.person2!, name: e.target.value },
                            })
                          }
                          className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                        />
                        <textarea
                          rows={3}
                          placeholder={'Putra dari Keluarga:\nBapak ...\n& Ibu ...'}
                          value={draft.person2.parents || ''}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              person2: { ...draft.person2!, parents: e.target.value },
                            })
                          }
                          className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white p-2.5 text-sm"
                        />
                        {capabilities.allowInstagram ? (
                          <input
                            type="text"
                            placeholder="Username Instagram (opsional)"
                            value={draft.person2.instagram || ''}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                person2: { ...draft.person2!, instagram: e.target.value },
                              })
                            }
                            className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                          />
                        ) : (
                          <p className="font-jakarta flex items-center gap-1.5 text-[11px] text-[#8E6F3A]">
                            <Lock className="h-3 w-3" /> Link Instagram tersedia mulai Paket Gold
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </section>

                {/* 5. Schedule & Optional Gift */}
                <section className="space-y-4 rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs sm:p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-cormorant text-[24px] font-bold text-[#1E2421]">
                      5. Jadwal, Lokasi &amp; Amplop Digital
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          events: [
                            ...(prev.events || []),
                            {
                              title: 'Sesi Tambahan',
                              date: prev.eventDateDisplay || '',
                              time: 'Pukul 13.00 WIB - Selesai',
                              venueName: '',
                              address: '',
                              mapsUrl: 'https://maps.google.com',
                            },
                          ],
                        }))
                      }
                      className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DED6C7] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-semibold text-[#1E2421] hover:border-[#1E2421]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Tambah Sesi
                    </button>
                  </div>

                  {(draft.events || []).map((ev, idx) => (
                    <div
                      key={idx}
                      className="space-y-2.5 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#8E6F3A]">
                          Sesi #{idx + 1}
                        </span>
                        {(draft.events || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                events: (prev.events || []).filter((_, i) => i !== idx),
                              }))
                            }
                            className="font-jakarta cursor-pointer text-xs text-red-600 hover:underline"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          type="text"
                          placeholder="Judul (mis. Akad Nikah)"
                          value={ev.title}
                          onChange={(e) => updateEvent(idx, 'title', e.target.value)}
                          className="font-jakarta rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Tanggal"
                          value={ev.date}
                          onChange={(e) => updateEvent(idx, 'date', e.target.value)}
                          className="font-jakarta rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Jam (mis. 09.00 - Selesai)"
                          value={ev.time}
                          onChange={(e) => updateEvent(idx, 'time', e.target.value)}
                          className="font-jakarta rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          placeholder="Nama Tempat / Gedung"
                          value={ev.venueName}
                          onChange={(e) => updateEvent(idx, 'venueName', e.target.value)}
                          className="font-jakarta rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="url"
                          placeholder="Link Google Maps (opsional)"
                          value={ev.mapsUrl}
                          onChange={(e) => updateEvent(idx, 'mapsUrl', e.target.value)}
                          className="font-jakarta rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Alamat Lengkap Lokasi Acara"
                        value={ev.address}
                        onChange={(e) => updateEvent(idx, 'address', e.target.value)}
                        className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  ))}

                  {/* Optional Client Wedding Gift — Gold & Platinum */}
                  <div className="border-t border-[#E5DDD0] pt-4">
                    {capabilities.allowGift ? (
                      <>
                        <div className="flex items-center justify-between">
                          <label className="font-jakarta flex cursor-pointer items-center gap-2 text-xs font-bold text-[#1E2421]">
                            <input
                              type="checkbox"
                              checked={Boolean(draft.enableGift)}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  enableGift: e.target.checked,
                                  gifts:
                                    e.target.checked && (!draft.gifts || draft.gifts.length === 0)
                                      ? [{ bank: 'Bank BCA', accountNumber: '', accountHolder: '' }]
                                      : draft.gifts,
                                })
                              }
                              className="h-4 w-4 accent-[#1E2421]"
                            />
                            Aktifkan Amplop Digital / Rekening Kado di Undangan (Termasuk{' '}
                            {activePackage?.name})
                          </label>
                          {draft.enableGift && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({
                                  ...p,
                                  gifts: [
                                    ...(p.gifts || []),
                                    { bank: 'Bank Mandiri', accountNumber: '', accountHolder: '' },
                                  ],
                                }))
                              }
                              className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DED6C7] px-2 py-1 text-xs"
                            >
                              <Plus className="h-3 w-3" /> Rekening
                            </button>
                          )}
                        </div>

                        {draft.enableGift && (
                          <div className="mt-3 space-y-2">
                            {(draft.gifts || []).map((g, idx) => (
                              <div key={idx} className="grid grid-cols-3 gap-2">
                                <input
                                  type="text"
                                  placeholder="Bank / E-Wallet"
                                  value={g.bank}
                                  onChange={(e) => updateGift(idx, 'bank', e.target.value)}
                                  className="font-jakarta rounded-lg border border-[#DED6C7] px-2.5 py-2 text-xs"
                                />
                                <input
                                  type="text"
                                  placeholder="No. Rekening Klien"
                                  value={g.accountNumber}
                                  onChange={(e) => updateGift(idx, 'accountNumber', e.target.value)}
                                  className="font-jakarta rounded-lg border border-[#DED6C7] px-2.5 py-2 text-xs"
                                />
                                <div className="flex gap-1">
                                  <input
                                    type="text"
                                    placeholder="Atas Nama"
                                    value={g.accountHolder}
                                    onChange={(e) =>
                                      updateGift(idx, 'accountHolder', e.target.value)
                                    }
                                    className="font-jakarta flex-1 rounded-lg border border-[#DED6C7] px-2.5 py-2 text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDraft((p) => ({
                                        ...p,
                                        gifts: (p.gifts || []).filter((_, i) => i !== idx),
                                      }))
                                    }
                                    className="cursor-pointer rounded-lg px-2 text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5DDD0] bg-[#FAF8F4] px-4 py-3">
                        <div className="flex items-center gap-2 text-xs text-[#5C625E]">
                          <Lock className="h-4 w-4 shrink-0 text-[#9A7B48]" />
                          <span>
                            <strong>Amplop Digital, Galeri Foto HD &amp; Custom Lagu MP3</strong>{' '}
                            tersedia mulai <strong>Paket Gold</strong>.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectPackage(
                              'gold',
                              'Paket ditingkatkan ke Paket Gold — Galeri Foto, Amplop Digital & Tema Animasi kini aktif!'
                            )
                          }
                          className="font-jakarta cursor-pointer rounded-lg bg-[#1E2421] px-3 py-1.5 text-[11px] font-semibold text-[#DFC38D] hover:bg-[#2F3934]"
                        >
                          Upgrade ke Gold
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Exclusive Love Story Timeline — Platinum Only */}
                  <div className="border-t border-[#E5DDD0] pt-4">
                    {capabilities.allowLoveStory ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="font-jakarta flex cursor-pointer items-center gap-2 text-xs font-bold text-[#1E2421]">
                            <input
                              type="checkbox"
                              checked={Boolean(draft.enableLoveStory)}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  enableLoveStory: e.target.checked,
                                  loveStory:
                                    e.target.checked &&
                                    (!draft.loveStory || draft.loveStory.length === 0)
                                      ? DEFAULT_LOVE_STORY
                                      : draft.loveStory,
                                })
                              }
                              className="h-4 w-4 accent-[#1E2421]"
                            />
                            <Heart className="h-3.5 w-3.5 text-[#B08D57]" />
                            Tampilkan Kisah Cinta (Love Story Timeline — Eksklusif Platinum)
                          </label>
                          {draft.enableLoveStory && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({
                                  ...p,
                                  loveStory: [
                                    ...(p.loveStory || []),
                                    { year: '2027', title: 'Momen Baru', story: '' },
                                  ],
                                }))
                              }
                              className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DED6C7] px-2 py-1 text-xs"
                            >
                              <Plus className="h-3 w-3" /> Momen
                            </button>
                          )}
                        </div>

                        {draft.enableLoveStory && (
                          <div className="space-y-2.5">
                            {(draft.loveStory || []).map((st, idx) => (
                              <div
                                key={idx}
                                className="space-y-2 rounded-xl border border-[#E7E0D3] bg-[#FAF8F4] p-3"
                              >
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    placeholder="Tahun"
                                    value={st.year}
                                    onChange={(e) =>
                                      updateLoveStoryItem(idx, 'year', e.target.value)
                                    }
                                    className="font-jakarta w-24 rounded-lg border border-[#DED6C7] bg-white px-2.5 py-1.5 text-xs font-semibold"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Judul Momen (mis. Pertama Bertemu)"
                                    value={st.title}
                                    onChange={(e) =>
                                      updateLoveStoryItem(idx, 'title', e.target.value)
                                    }
                                    className="font-jakarta flex-1 rounded-lg border border-[#DED6C7] bg-white px-2.5 py-1.5 text-xs font-semibold"
                                  />
                                  {(draft.loveStory || []).length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDraft((p) => ({
                                          ...p,
                                          loveStory: (p.loveStory || []).filter((_, i) => i !== idx),
                                        }))
                                      }
                                      className="cursor-pointer rounded p-1 text-red-600 hover:bg-red-50"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                                <textarea
                                  rows={2}
                                  placeholder="Cerita singkat momen tersebut..."
                                  value={st.story}
                                  onChange={(e) =>
                                    updateLoveStoryItem(idx, 'story', e.target.value)
                                  }
                                  className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white p-2 text-xs"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFD7C8] bg-[#FAF6EE] px-4 py-3">
                        <div className="flex items-center gap-2 text-xs text-[#5C513D]">
                          <Lock className="h-4 w-4 shrink-0 text-[#9A7B48]" />
                          <span>
                            <strong>Section Kisah Cinta (Love Story) &amp; Bonus Voucher Photobooth</strong>{' '}
                            khusus <strong>Paket Platinum</strong>.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectPackage(
                              'platinum',
                              'Paket ditingkatkan ke Paket Platinum — fitur Kisah Cinta (Love Story) kini terbuka!'
                            )
                          }
                          className="font-jakarta cursor-pointer rounded-lg bg-[#C9A96E] px-3 py-1.5 text-[11px] font-bold text-[#1E2421] hover:bg-[#DEC087]"
                        >
                          Upgrade ke Platinum
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Notes / Custom Music Request */}
                  <div>
                    <label className="font-jakarta mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#4E5450]">
                      <Music className="h-3.5 w-3.5 text-[#9A7B48]" />
                      {capabilities.allowCustomMusic
                        ? 'Request Judul Lagu MP3 & Catatan Tambahan (Opsional)'
                        : 'Catatan Tambahan untuk Admin (Opsional)'}
                    </label>
                    <textarea
                      rows={2}
                      placeholder={
                        capabilities.allowCustomMusic
                          ? 'Tulis judul lagu favorit Anda untuk musik latar MP3, atau catatan khusus lainnya...'
                          : 'Catatan khusus untuk admin (musik latar Paket Silver menggunakan instrumen bawaan)...'
                      }
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] p-3 text-sm outline-none focus:border-[#1E2421]"
                    />
                  </div>
                </section>
              </div>

              {/* RIGHT COLUMN: STICKY LIVE PREVIEW + PAYMENT ACCOUNTS + ORDER BUTTON */}
              <aside className="space-y-5 lg:sticky lg:top-6 lg:col-span-5">
                {/* Live Theme Preview Card */}
                <div className="rounded-2xl border border-[#E5DDD0] bg-white p-5 text-center shadow-xs">
                  <p className="font-jakarta text-[10px] font-bold uppercase tracking-[0.22em] text-[#9A7B48]">
                    Pratinjau Tema Dipilih
                  </p>
                  <h3 className="font-cormorant mt-0.5 text-[24px] font-bold text-[#1E2421]">
                    {activeTheme.name}
                  </h3>
                  <div className="mx-auto mt-3 max-w-[185px]">
                    <PhoneMockup item={liveMockupItem} />
                  </div>
                </div>

                {/* Payment & Checkout Card */}
                <div className="rounded-2xl border border-[#C9A96E]/70 bg-[#1E2421] p-5 text-[#F6EFE2] shadow-xl sm:p-6">
                  <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                    <CreditCard className="h-5 w-5 text-[#D9BC84]" />
                    <h3 className="font-cormorant text-[24px] font-bold text-[#FAF6EE]">
                      Ringkasan &amp; Pembayaran
                    </h3>
                  </div>

                  <div className="mt-4 space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between text-[#D5CFC3]">
                      <span>Tema Desain</span>
                      <span className="font-semibold text-white">{activeTheme.name}</span>
                    </div>
                    <div className="flex justify-between text-[#D5CFC3]">
                      <span>Paket Dipilih</span>
                      <span className="font-semibold text-white">
                        {activePackage?.name || 'Paket Gold'} ({activePackage?.duration || '1 Tahun'})
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-white/15 pt-3">
                      <span className="font-semibold text-[#E8E2D5]">Total Pembayaran</span>
                      <span className="font-cormorant text-[32px] font-bold leading-none text-[#DFC38D]">
                        {formatRupiah(activePackage?.price || 119000)}
                      </span>
                    </div>
                  </div>

                  {/* Admin Bank Accounts */}
                  <div className="mt-5">
                    <p className="font-jakarta mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9BC84]">
                      <Building2 className="h-3.5 w-3.5" />
                      Transfer ke Rekening Admin:
                    </p>

                    <div className="space-y-2">
                      {(settings?.paymentAccounts || []).map((acc, idx) => {
                        const isChosen = selectedBank === acc.bank;
                        return (
                          <div
                            key={`${acc.bank}-${idx}`}
                            onClick={() => setSelectedBank(acc.bank)}
                            className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition ${
                              isChosen
                                ? 'border-[#C9A96E] bg-[#C9A96E]/15'
                                : 'border-white/10 bg-white/5 hover:border-white/30'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="font-jakarta text-xs font-bold text-[#F3E4C6]">
                                {acc.bank}
                              </p>
                              <p className="font-jakarta text-sm font-bold tracking-wider text-white">
                                {acc.accountNumber}
                              </p>
                              <p className="font-jakarta text-[10px] text-white/70">
                                a.n. {acc.accountHolder}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={(ev) => {
                                ev.stopPropagation();
                                handleCopyAccount(`pay-${idx}`, acc.accountNumber);
                              }}
                              className="font-jakarta shrink-0 cursor-pointer rounded-lg border border-[#C9A96E]/60 px-2.5 py-1 text-[11px] font-semibold text-[#F3E4C6] transition hover:bg-[#C9A96E] hover:text-[#1E2421]"
                            >
                              {copiedBank === `pay-${idx}` ? 'Tersalin!' : 'Salin'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="font-jakarta mt-4 rounded-xl bg-red-500/20 px-3.5 py-2.5 text-xs font-medium text-red-200">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="font-jakarta mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C9A96E] px-5 py-3.5 text-sm font-bold text-[#1E2421] shadow-lg transition hover:bg-[#DEC087] disabled:opacity-60"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {submitting ? 'Memproses Pesanan...' : 'Pesan & Kirim ke WA Admin'}
                  </button>

                  <p className="font-jakarta mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-white/65">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#D9BC84]" />
                    Otomatis tersinkron ke Admin Studio &amp; membuka WhatsApp Admin
                  </p>
                </div>
              </aside>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
