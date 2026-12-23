import { weddingCopy } from '../data/weddingCopy';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Film,
  FolderUp,
  MessageCircle,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { api } from '../utils/api';
import { THEME_LIST, getThemePreset } from '../data/themePresets';
import { MomentaLogo } from '../components/MomentaLogo';
import { PhoneMockup } from '../components/PhoneMockup';
import { buildInvitationUrl } from '../utils/assets';
import {
  buildAddonSpecialWaUrl,
  buildAdminImportUrl,
  DEFAULT_ADMIN_WA_DISPLAY,
  formatRupiah,
  getAddonExampleRoute,
  getAddonExplanationVideoUrl,
  resolveAdminWaNumber,
  SAMPLE_VIDEO_LOVESTORY_URL,
  toEmbedVideoUrl,
} from '../utils/orderSync';
import type {
  BrandSettings,
  CatalogItem,
  EventItem,
  GiftAccount,
  InvitationData,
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

  return weddingCopy<Partial<InvitationData>>({
    slug: '',
    themeId,
    eventType,
    isDemo: false,
    paymentStatus: 'Menunggu Pembayaran',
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
    enableVirtualPhotobooth: false,
    enableGuestDrive: false,
    guestDriveUrl: '',
    enableVideoLoveStory: false,
    videoLoveStoryUrl: '',
  });
}

export const OrderPage: React.FC = () => {
  const { themeId: routeThemeId } = useParams<{ themeId?: string }>();
  const initialTheme = routeThemeId || 'sage-classic';

  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [selectedBank, setSelectedBank] = useState('Bank BCA');
  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [draft, setDraft] = useState<Partial<InvitationData>>(() =>
    createInitialOrderDraft(initialTheme)
  );

  const [videoPreview, setVideoPreview] = useState<{
    addonId: string;
    url: string;
    title: string;
    price: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const basePrice = settings?.basePrice ?? 100000;
  const addonsList = settings?.addons || [];

  const selectedAddons = useMemo(
    () => addonsList.filter((a) => selectedAddonIds.includes(a.id)),
    [addonsList, selectedAddonIds]
  );

  const totalPrice = useMemo(
    () => basePrice + selectedAddons.reduce((sum, a) => sum + a.price, 0),
    [basePrice, selectedAddons]
  );

  const activeTheme = useMemo(
    () => getThemePreset(draft.themeId || initialTheme),
    [draft.themeId, initialTheme]
  );

  const activeCatalogItem = useMemo(
    () => catalogItems.find((c) => c.themeId === (draft.themeId || initialTheme)) || null,
    [catalogItems, draft.themeId, initialTheme]
  );

  const liveMockupItem: CatalogItem = useMemo(() => {
    const coverImg = activeTheme.illustration ||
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

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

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
      const themeCover =
        activeCatalogItem?.preview?.coverImage ||
        draft.coverSlides?.[0] ||
        '/images/couple-floral-cover.jpg';

      const hasPhotobooth = selectedAddonIds.includes('virtual-photobooth');
      const hasGuestDrive = selectedAddonIds.includes('guest-drive');
      const hasVideoLove = selectedAddonIds.includes('video-lovestory');

      const payloadDraft: Partial<InvitationData> = {
        ...draft,
        themeId: activeTheme.id,
        paymentStatus: 'Menunggu Pembayaran',
        enableVirtualPhotobooth: hasPhotobooth,
        enableGuestDrive: hasGuestDrive,
        guestDriveUrl: hasGuestDrive ? draft.guestDriveUrl || 'https://drive.google.com' : '',
        enableVideoLoveStory: hasVideoLove,
        videoLoveStoryUrl: hasVideoLove
          ? draft.videoLoveStoryUrl || SAMPLE_VIDEO_LOVESTORY_URL
          : '',
        coverSlides: activeTheme.illustration ? [activeTheme.illustration] : draft.coverSlides?.length ? draft.coverSlides : [themeCover],
        ...(activeTheme.illustration && {
          gallery: [],
          person1: { ...draft.person1!, photo: activeTheme.illustration },
          person2: draft.person2 && { ...draft.person2, photo: activeTheme.illustration },
        }),
      };

      const { order, invitation } = await api.createOrder({
        customerName: customerName.trim(),
        customerWhatsapp: customerWhatsapp.trim(),
        themeId: activeTheme.id,
        themeName: activeTheme.name,
        basePrice,
        selectedAddonIds,
        selectedAddonNames: selectedAddons.map((a) => `+ ${a.name} (${formatRupiah(a.price)})`),
        totalPrice,
        selectedBank,
        notes: notes.trim(),
        invitationDraft: payloadDraft,
      });

      const chosenAccount = settings?.paymentAccounts?.find((a) => a.bank === selectedBank);
      const adminWa = resolveAdminWaNumber(settings?.whatsappNumber);
      const syncLink = buildAdminImportUrl(order);

      const eventsSummary = (invitation.events || [])
        .map(
          (ev) =>
            `• ${ev.title}: ${ev.date} (${ev.time}) — ${ev.venueName}${
              ev.address ? `, ${ev.address}` : ''
            }`
        )
        .join('\n');

      const addonsLines =
        selectedAddons.length > 0
          ? selectedAddons
              .map((a) => `• + ${a.name} (Link Khusus Pengantin): ${formatRupiah(a.price)}`)
              .join('\n')
          : '• Tidak ada tambahan';

      const addonSpecialBlock =
        selectedAddons.length > 0
          ? [
              ``,
              `*Permintaan Khusus Link Pengantin (Add-on Terpisah dari Undangan):*`,
              ...selectedAddons.map((a) => `✨ Mohon aktifkan Link Khusus *${a.name}* untuk *${invitation.coupleTitle}*`),
            ].join('\n')
          : null;

      const waMessage = [
        `*PESANAN UNDANGAN DIGITAL — ${(settings?.shortName || 'MOMENTA PHOTOBOOTH').toUpperCase()}*`,
        `Kode Pesanan: *${order.orderCode}*`,
        ``,
        `*Detail Pemesan*`,
        `• Nama: ${order.customerName}`,
        `• WhatsApp: ${order.customerWhatsapp}`,
        ``,
        `*Rincian Harga*`,
        `• Tema Undangan (${order.themeName}): ${formatRupiah(basePrice)}`,
        `*Opsi Tambahan (Link Khusus Pengantin):*`,
        addonsLines,
        `• *Total Pembayaran: ${formatRupiah(order.totalPrice)}*`,
        `• Rekening Tujuan: ${selectedBank} (${chosenAccount?.accountNumber || 'xxxx'} a.n. ${chosenAccount?.accountHolder || 'Momenta Photobooth'})`,
        ``,
        `*Data Undangan*`,
        `• Judul / Pasangan: ${invitation.coupleTitle}`,
        `• Link URL: /u/${invitation.slug}`,
        `• Tanggal Acara: ${invitation.eventDateDisplay}`,
        `• Profil 1: ${invitation.person1?.name || '-'}`,
        invitation.person2 ? `• Profil 2: ${invitation.person2.name || '-'}` : null,
        eventsSummary ? `\n*Jadwal Acara*\n${eventsSummary}` : null,
        addonSpecialBlock,
        order.notes ? `\n*Catatan:* ${order.notes}` : null,
        ``,
        `Saya akan segera mengirimkan bukti transfer${activeTheme.illustration ? '' : ' & foto undangan'}. Setelah dikonfirmasi Lunas, mohon kirimkan link Generator Nama Tamu, link RSVP${
          selectedAddons.length > 0 ? ', serta Link Khusus Pengantin untuk add-on yang dipilih' : ''
        } ya Admin. Terima kasih!`,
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

  const renderAddonIcon = (id: string) => {
    if (id === 'virtual-photobooth') return <Camera className="h-4 w-4" />;
    if (id === 'guest-drive') return <FolderUp className="h-4 w-4" />;
    return <Film className="h-4 w-4" />;
  };

  const modalEmbed = videoPreview ? toEmbedVideoUrl(videoPreview.url) : null;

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
            to="/katalog"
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
             ORDER SUCCESS & PAYMENT INSTRUCTIONS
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
                Draft undangan <strong>{completedOrder.invitation.coupleTitle}</strong> sudah otomatis tersinkron ke sistem Admin Studio Momenta. Setelah transfer dikonfirmasi <strong>Lunas</strong> oleh Admin, Anda juga akan menerima <strong>Link Generator Nama Tamu (+ Video Tutorial)</strong> &amp; <strong>Link Rekap RSVP</strong>.
              </p>
            </div>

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
                  <span className="text-[#636965]">
                    Undangan Digital ({completedOrder.order.themeName})
                  </span>
                  <span className="font-semibold">
                    {formatRupiah(completedOrder.order.basePrice)}
                  </span>
                </div>
                {completedOrder.order.selectedAddonNames.map((label, idx) => (
                  <div key={idx} className="flex justify-between text-xs text-[#4E5450]">
                    <span>Opsi Tambahan</span>
                    <span className="font-semibold text-[#1E2421]">{label}</span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-[#E5DDD0] pt-2.5 text-base">
                  <span className="font-semibold">Total Pembayaran</span>
                  <span className="font-cormorant text-[28px] font-bold text-[#1E2421]">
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

            {completedOrder.order.selectedAddonNames?.length > 0 && (
              <div className="mt-4 rounded-2xl border border-[#C9A96E] bg-[#FAF6EE] p-4 text-center">
                <p className="font-jakarta text-xs font-semibold text-[#5A4B31]">
                  Anda memilih Add-on <strong>Link Khusus Pengantin</strong> ({completedOrder.order.selectedAddonNames.join(', ')}). Kirim pesan khusus aktivasi ke WhatsApp khusus Add-on:
                </p>
                <a
                  href={buildAddonSpecialWaUrl({
                    addonName: completedOrder.order.selectedAddonNames.join(', '),
                    coupleTitle: completedOrder.invitation.coupleTitle,
                    slug: completedOrder.invitation.slug,
                    orderCode: completedOrder.order.orderCode,
                  })}
                  target="_blank"
                  rel="noreferrer"
                  className="font-jakarta mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E2421] px-5 py-2.5 text-xs font-bold text-[#DFC38D] shadow transition hover:bg-[#2F3934]"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-400" />
                  Kirim Pesan Khusus Add-on ke WA ({DEFAULT_ADMIN_WA_DISPLAY})
                </a>
              </div>
            )}
          </div>
        ) : (
          /* ============================================================
             FLAT 100K + 3 ADD-ONS SYNCHRONIZED ORDER FORM
             ============================================================ */
          <div>
            <div className="mb-8 text-center">
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A7B48]">
                Harga Flat {formatRupiah(basePrice)} • Semua Tema &amp; Fitur Lengkap
              </p>
              <h1 className="font-cormorant mt-1 text-[34px] font-bold text-[#1E2421] sm:text-[44px]">
                Pesan Undangan Digital Anda
              </h1>
              <p className="font-jakarta mx-auto mt-1 max-w-2xl text-xs text-[#636965] sm:text-sm">
                Data yang Anda isi langsung tersinkron otomatis ke <strong>Buat Undangan Klien Baru</strong> di Admin Studio. Setelah konfirmasi Lunas, Anda juga akan mendapat akses <strong>Generator Link Tamu + Video Tutorial</strong> dan <strong>Rekap RSVP</strong>.
              </p>
            </div>

            <form
              onSubmit={handleSubmitOrder}
              className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12"
            >
              {/* LEFT COLUMN */}
              <div className="space-y-6 lg:col-span-7">
                {/* 1. Optional Paid Add-ons */}
                <section className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-cormorant flex items-center gap-2 text-[24px] font-bold text-[#1E2421]">
                      <Sparkles className="h-5 w-5 text-[#B08D57]" />
                      1. Opsi Tambahan (Opsional)
                    </h2>
                    <span className="font-jakarta rounded-full bg-[#FAF6EE] px-3 py-1 text-[11px] font-bold text-[#8E6F3A]">
                      Harga Dasar: {formatRupiah(basePrice)}
                    </span>
                  </div>
                  <p className="font-jakarta mt-1 text-xs leading-relaxed text-[#636965]">
                    Centang fitur tambahan di bawah jika ingin memesan <strong>Link Khusus Pengantin</strong> (diberikan terpisah dari halaman undangan setelah Lunas — otomatis mengirim pesan khusus ke WA <strong>{DEFAULT_ADMIN_WA_DISPLAY}</strong>).
                  </p>

                  <div className="mt-4 space-y-3">
                    {addonsList.map((addon) => {
                      const checked = selectedAddonIds.includes(addon.id);
                      return (
                        <div
                          key={addon.id}
                          onClick={() => toggleAddon(addon.id)}
                          className={`cursor-pointer rounded-xl border p-4 transition ${
                            checked
                              ? 'border-[#1E2421] bg-[#1E2421] text-[#F6EFE2] shadow-md'
                              : 'border-[#E5DDD0] bg-[#FAF8F4] text-[#1E2421] hover:border-[#C9A96E]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                  checked
                                    ? 'border-[#C9A96E] bg-[#C9A96E] text-[#1E2421]'
                                    : 'border-[#C9C1B2] bg-white'
                                }`}
                              >
                                {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={checked ? 'text-[#D9BC84]' : 'text-[#8E6F3A]'}
                                  >
                                    {renderAddonIcon(addon.id)}
                                  </span>
                                  <span className="font-jakarta text-sm font-bold">
                                    + {addon.name}
                                  </span>
                                </div>
                                <p
                                  className={`font-jakarta mt-1 text-xs leading-relaxed ${
                                    checked ? 'text-[#D9D3C7]' : 'text-[#5C625E]'
                                  }`}
                                >
                                  {addon.description}
                                </p>

                                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={(ev) => {
                                      ev.stopPropagation();
                                      setVideoPreview({
                                        addonId: addon.id,
                                        url: getAddonExplanationVideoUrl(addon.id, addon.sampleUrl),
                                        title: `Video Penjelasan — ${addon.name}`,
                                        price: addon.price,
                                      });
                                    }}
                                    className={`font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                                      checked
                                        ? 'bg-[#C9A96E] text-[#1E2421] hover:bg-[#DEC087]'
                                        : 'border border-[#C9A96E] bg-white text-[#8E6F3A] hover:bg-[#FAF6EE]'
                                    }`}
                                  >
                                    <Play className="h-3 w-3 fill-current" />
                                    Video Penjelasan
                                  </button>
                                  <Link
                                    to={getAddonExampleRoute(addon.id)}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(ev) => ev.stopPropagation()}
                                    className={`font-jakarta inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                                      checked
                                        ? 'border border-white/25 bg-white/10 text-[#F6EFE2] hover:bg-white/20'
                                        : 'bg-[#1E2421] text-[#F6EFE2] hover:bg-[#2F3934]'
                                    }`}
                                  >
                                    <ExternalLink className="h-3 w-3 text-[#DFC38D]" />
                                    Link Contoh
                                  </Link>
                                  <a
                                    href={buildAddonSpecialWaUrl({
                                      addonName: addon.name,
                                      addonPrice: addon.price,
                                      coupleTitle: draft.coupleTitle,
                                      slug: draft.slug,
                                      adminWa: settings?.whatsappNumber,
                                    })}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(ev) => ev.stopPropagation()}
                                    className={`font-jakarta inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                                      checked
                                        ? 'bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                                        : 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                    }`}
                                  >
                                    <MessageCircle className="h-3 w-3" />
                                    Pesan Khusus WA
                                  </a>
                                </div>
                              </div>
                            </div>

                            <span
                              className={`font-cormorant shrink-0 text-[22px] font-bold ${
                                checked ? 'text-[#DFC38D]' : 'text-[#1E2421]'
                              }`}
                            >
                              +{formatRupiah(addon.price)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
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

                {/* 3. Theme & Main Invitation Info */}
                <section className="space-y-4 rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs sm:p-6">
                  <h2 className="font-cormorant text-[24px] font-bold text-[#1E2421]">
                    3. Tema &amp; Detail Utama Undangan
                  </h2>

                  <div>
                    <label className="font-jakarta mb-2 block text-xs font-semibold text-[#4E5450]">
                      Pilih Tema Desain (Bebas Pilih Semua {THEME_LIST.length} Tema)
                    </label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {THEME_LIST.map((t) => {
                        const selected = draft.themeId === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              const matched = catalogItems.find((c) => c.themeId === t.id);
                              setDraft((prev) => ({
                                ...weddingCopy(prev, t.id),
                                themeId: t.id,
                                coverSlides: matched?.preview?.coverImage
                                  ? [matched.preview.coverImage, ...(prev.coverSlides || []).slice(1)]
                                  : prev.coverSlides,
                              }));
                            }}
                            className={`font-jakarta flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                              selected
                                ? 'border-[#1E2421] bg-[#1E2421] font-semibold text-[#F6EFE2]'
                                : 'border-[#E5DDD0] bg-[#FAF8F4] text-[#1E2421] hover:border-[#C9A96E]'
                            }`}
                          >
                            <span
                              className="h-4 w-4 shrink-0 rounded-full border border-white/60"
                              style={{ backgroundColor: t.primaryBg }}
                            />
                            <span className="truncate">{t.name}</span>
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
                        placeholder={'Bapak ...\n&\nIbu ...'}
                        value={draft.person1?.parents || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            person1: { ...draft.person1!, parents: e.target.value },
                          })
                        }
                        className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white p-2.5 text-sm"
                      />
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
                          placeholder={'Bapak ...\n&\nIbu ...'}
                          value={draft.person2.parents || ''}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              person2: { ...draft.person2!, parents: e.target.value },
                            })
                          }
                          className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white p-2.5 text-sm"
                        />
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
                      </div>
                    )}
                  </div>
                </section>

                {/* 5. Schedule, Gift & Notes */}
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

                  {/* Client Wedding Gift */}
                  <div className="border-t border-[#E5DDD0] pt-4">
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
                        Aktifkan Amplop Digital / Rekening Kado di Undangan (Gratis termasuk)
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
                                onChange={(e) => updateGift(idx, 'accountHolder', e.target.value)}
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
                  </div>

                  <div>
                    <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                      Request Lagu MP3 / Catatan Tambahan (Opsional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Misalnya: judul lagu latar favorit, catatan foto, atau permintaan khusus lainnya..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] p-3 text-sm outline-none focus:border-[#1E2421]"
                    />
                  </div>
                </section>
              </div>

              {/* RIGHT COLUMN: STICKY PREVIEW + PAYMENT SUMMARY */}
              <aside className="space-y-5 lg:sticky lg:top-6 lg:col-span-5">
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

                {/* Payment Summary */}
                <div className="rounded-2xl border border-[#C9A96E]/70 bg-[#1E2421] p-5 text-[#F6EFE2] shadow-xl sm:p-6">
                  <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                    <CreditCard className="h-5 w-5 text-[#D9BC84]" />
                    <h3 className="font-cormorant text-[24px] font-bold text-[#FAF6EE]">
                      Ringkasan &amp; Pembayaran
                    </h3>
                  </div>

                  <div className="mt-4 space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between text-[#D5CFC3]">
                      <span>Undangan ({activeTheme.name})</span>
                      <span className="font-semibold text-white">{formatRupiah(basePrice)}</span>
                    </div>
                    {selectedAddons.map((addon) => (
                      <div key={addon.id} className="flex justify-between text-[#D9BC84]">
                        <span>+ {addon.name}</span>
                        <span className="font-semibold">+{formatRupiah(addon.price)}</span>
                      </div>
                    ))}
                    <div className="flex items-baseline justify-between border-t border-white/15 pt-3">
                      <span className="font-semibold text-[#E8E2D5]">Total Pembayaran</span>
                      <span className="font-cormorant text-[32px] font-bold leading-none text-[#DFC38D]">
                        {formatRupiah(totalPrice)}
                      </span>
                    </div>
                  </div>

                  {/* Admin Payment Accounts */}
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

      {/* Video Penjelasan Preview Modal */}
      {videoPreview && modalEmbed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setVideoPreview(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[#C9A96E]/50 bg-[#1E2421] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-[#F6EFE2]">
              <div className="flex items-center gap-2">
                <Film className="h-4 w-4 text-[#D9BC84]" />
                <span className="font-cormorant text-xl font-bold">
                  {videoPreview.title} (+ {formatRupiah(videoPreview.price)})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVideoPreview(null)}
                className="cursor-pointer rounded-full p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              {modalEmbed.type === 'video' ? (
                <video src={modalEmbed.src} controls autoPlay className="h-full w-full" />
              ) : (
                <iframe
                  src={modalEmbed.src}
                  title={videoPreview.title}
                  allow="autoplay; fullscreen"
                  className="h-full w-full border-0"
                />
              )}
            </div>
            <div className="flex items-center justify-between px-5 py-3 text-xs text-white/75">
              <a
                href={videoPreview.url}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#D9BC84]"
              >
                Buka video di Google Drive
              </a>
              <button
                type="button"
                onClick={() => {
                  if (!selectedAddonIds.includes(videoPreview.addonId)) {
                    toggleAddon(videoPreview.addonId);
                  }
                  setVideoPreview(null);
                }}
                className="cursor-pointer rounded-lg bg-[#C9A96E] px-4 py-1.5 font-bold text-[#1E2421]"
              >
                Tambahkan ke Pesanan (+{formatRupiah(videoPreview.price)})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
