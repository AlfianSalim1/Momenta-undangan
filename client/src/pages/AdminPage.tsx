import { BookingAdmin } from './BookingPage';
import { weddingCopy } from '../data/weddingCopy';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  FolderUp,
  ImagePlus,
  Layers,
  Link2,
  Lock,
  LogOut,
  MessageCircle,
  MessageSquareHeart,
  Music,
  Plus,
  Save,
  Send,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Video,
  X,
} from 'lucide-react';
import { api, STORAGE_MODE } from '../utils/api';
import { assetUrl, buildInvitationUrl, IS_STATIC_MODE } from '../utils/assets';
import { exportStaticStoreBackup, importStaticStoreBackup } from '../data/staticStore';
import {
  buildAddonPortalUrl,
  buildAddonSpecialWaUrl,
  buildClientPortalUrl,
  decodeOrderSyncPayload,
  extractQueryParam,
  formatRupiah,
  resolveTutorialVideoUrl,
  SAMPLE_VIDEO_LOVESTORY_URL,
} from '../utils/orderSync';
import { THEME_LIST, getThemePreset } from '../data/themePresets';
import { MomentaLogo } from '../components/MomentaLogo';
import type {
  BrandSettings,
  CatalogItem,
  EventItem,
  GiftAccount,
  InvitationData,
  LoveStoryItem,
  OrderRecord,
  RsvpEntry,
} from '../types';

const DEFAULT_LOVE_STORY: LoveStoryItem[] = [
  {
    year: '2022',
    title: 'Pertama Bertemu',
    story:
      'Semua berawal dari pertemuan sederhana yang tak disangka membawa percakapan panjang dan rasa nyaman yang terus tumbuh.',
  },
  {
    year: '2025',
    title: 'Menjalin Komitmen',
    story:
      'Setelah saling mengenal dan menguatkan di berbagai fase kehidupan, kami memantapkan hati bersama restu kedua keluarga besar.',
  },
  {
    year: '2027',
    title: 'Menuju Hari Bahagia',
    story:
      'Dengan penuh rasa syukur, kami siap melangkah ke babak baru membangun keluarga sakinah, mawaddah, dan warahmah.',
  },
];

type AdminTab = 'jadwal' | 'orders' | 'invitations' | 'guests' | 'rsvps' | 'brand';

const ADMIN_PASSCODE = '054163598';
const AUTH_SESSION_KEY = 'momenta_admin_auth_v1';

const PRESET_STOCK_PHOTOS = [
  { label: 'Cover Floral', url: '/images/couple-floral-cover.jpg' },
  { label: 'Kebaya 1', url: '/images/couple-kebaya-1.jpg' },
  { label: 'Kebaya 2', url: '/images/couple-kebaya-2.jpg' },
  { label: 'Monokrom 1', url: '/images/couple-bw-1.jpg' },
  { label: 'Monokrom 2', url: '/images/couple-bw-2.jpg' },
  { label: 'Dark Luxury', url: '/images/couple-dark-luxury.jpg' },
  { label: 'Pastel Garden', url: '/images/couple-pastel-garden.jpg' },
  { label: 'Cincin & Bunga', url: '/images/couple-rings-detail.jpg' },
  { label: 'Birthday Blush', url: '/images/theme-birthday-blush.jpg' },
  { label: 'Birthday Gold', url: '/images/theme-birthday-gold.jpg' },
  { label: 'Khitan Sky', url: '/images/theme-khitan-sky.jpg' },
];

function createEmptyInvitationDraft(): Partial<InvitationData> {
  return {
    slug: '',
    themeId: 'sage-classic',
    eventType: 'wedding',
    isDemo: false,
    paymentStatus: 'Menunggu Pembayaran',
    enableLoveStory: false,
    loveStory: DEFAULT_LOVE_STORY,
    enableVirtualPhotobooth: false,
    enableGuestDrive: false,
    guestDriveUrl: '',
    enableVideoLoveStory: false,
    videoLoveStoryUrl: '',
    coverSubtitleTop: 'The Wedding Of',
    coverSubtitleTagline: 'We invited you to celebrate our wedding',
    coupleTitle: '',
    eventDateDisplay: 'Sabtu, 28 November 2027',
    eventIsoDate: '2027-11-28T10:00:00+07:00',
    introHeading: 'Kedua Mempelai',
    introQuote:
      '"Setiap kisah memiliki awal. Inilah awal perjalanan kami untuk melangkah bersama, saling menemani dalam setiap bab kehidupan."',
    person1: {
      name: '',
      roleLabel: 'Putri dari Keluarga',
      parents: 'Bapak ...\n&\nIbu ...',
      instagram: '',
      photo: '/images/couple-kebaya-1.jpg',
    },
    person2: {
      name: '',
      roleLabel: 'Putra dari Keluarga',
      parents: 'Bapak ...\n&\nIbu ...',
      instagram: '',
      photo: '/images/couple-kebaya-2.jpg',
    },
    eventIntroText:
      'Bergabunglah bersama Kami menyaksikan sekaligus merayakan terbentuknya ikatan suci ini. Kami ingin Anda menjadi bagian dari hari istimewa kami.',
    events: [
      {
        title: 'Akad Nikah',
        date: 'Sabtu, 28 November 2027',
        time: 'Pukul 09.00 WIB - Selesai',
        venueName: 'KEDIAMAN MEMPELAI WANITA',
        address: 'Alamat lengkap lokasi acara',
        mapsUrl: 'https://maps.google.com',
      },
      {
        title: 'Acara Resepsi',
        date: 'Sabtu, 28 November 2027',
        time: 'Pukul 11.00 WIB - Selesai',
        venueName: 'KEDIAMAN MEMPELAI WANITA',
        address: 'Alamat lengkap lokasi acara',
        mapsUrl: 'https://maps.google.com',
      },
    ],
    coverSlides: [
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
    musicPreset: 'romantic-piano',
    enableGift: false,
    gifts: [],
  };
}

export const AdminPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Password Gate State (Sandi: 054163598)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(AUTH_SESSION_KEY) === 'granted';
    } catch {
      return false;
    }
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>(searchParams.get('tab') === 'jadwal' ? 'jadwal' : 'orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [invitations, setInvitations] = useState<InvitationData[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);
  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Filter states
  const [invFilter, setInvFilter] = useState<'all' | 'client' | 'demo'>('all');
  const [invSearch, setInvSearch] = useState('');
  const [rsvpSlugFilter, setRsvpSlugFilter] = useState('all');
  const [rsvpStatusFilter, setRsvpStatusFilter] = useState<'all' | 'Hadir' | 'Tidak Hadir'>('all');

  // Guest Link Generator states
  const [selectedGuestSlug, setSelectedGuestSlug] = useState('nadia-rafi');
  const [guestNamesText, setGuestNamesText] = useState(
    'Bapak Budi Santoso & Ibu\nKeluarga Besar H. Ahmad\nRina & Pasangan'
  );
  const [waTemplate, setWaTemplate] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Editor Modal states
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingOriginalSlug, setEditingOriginalSlug] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<InvitationData>>(createEmptyInvitationDraft());
  const [savingDraft, setSavingDraft] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<BrandSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === ADMIN_PASSCODE) {
      try {
        window.sessionStorage.setItem(AUTH_SESSION_KEY, 'granted');
      } catch {
        // ignore storage errors
      }
      setIsAuthenticated(true);
      setAuthError(null);
      setPasswordInput('');
    } else {
      setAuthError('Sandi admin tidak valid. Silakan periksa kembali.');
    }
  };

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // ignore
    }
    setIsAuthenticated(false);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [invList, catData, allRsvps, orderList] = await Promise.all([
        api.getInvitations(),
        api.getCatalog(),
        api.getAllRsvps(),
        api.getOrders(),
      ]);
      setInvitations(invList);
      setCatalog(catData.items);
      setSettings(catData.settings);
      setSettingsDraft(JSON.parse(JSON.stringify(catData.settings)));
      setWaTemplate(catData.settings.guestShareTemplate || '');
      setRsvps(allRsvps);
      setOrders(orderList);
      if (invList.length > 0 && !invList.some((i) => i.slug === selectedGuestSlug)) {
        setSelectedGuestSlug(invList[0].slug);
      }
      return { invList, orderList };
    } catch (err) {
      console.error(err);
      showToast('Gagal memuat data studio');
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Admin Studio — Momenta Photobooth';
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    void loadAll().then((loaded) => {
      // Auto-sync incoming order from WhatsApp Link (?importOrder=...) straight into "Buat Undangan Klien Baru"
      const importToken = extractQueryParam(searchParams, 'importOrder');
      if (importToken) {
        const decoded = decodeOrderSyncPayload(importToken);
        if (decoded && decoded.invitationDraft) {
          const existingInv = loaded?.invList.find(
            (i) => i.slug === decoded.invitationDraft?.slug
          );
          if (existingInv) {
            setEditingOriginalSlug(existingInv.slug);
            setDraft(weddingCopy(JSON.parse(JSON.stringify(existingInv))));
          } else {
            setEditingOriginalSlug(null);
            setDraft({
              ...createEmptyInvitationDraft(),
              ...decoded.invitationDraft,
              isDemo: false,
            });
          }
          setActiveTab('invitations');
          setEditorOpen(true);
          showToast(
            `Pesanan ${decoded.orderCode || ''} dari ${decoded.customerName || 'klien'} otomatis dimuat ke Buat Undangan Klien Baru!`
          );
          // Clear query param cleanly
          const next = new URLSearchParams(searchParams);
          next.delete('importOrder');
          setSearchParams(next, { replace: true });
        }
      }
    });
  }, [isAuthenticated]);

  const stats = useMemo(() => {
    const totalInv = invitations.length;
    const clientInv = invitations.filter((i) => !i.isDemo).length;
    const totalRsvp = rsvps.length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === 'Menunggu Pembayaran').length;
    return { totalInv, clientInv, totalRsvp, totalOrders, pendingOrders };
  }, [invitations, rsvps, orders]);

  const filteredInvitations = useMemo(() => {
    return invitations.filter((inv) => {
      if (invFilter === 'client' && inv.isDemo) return false;
      if (invFilter === 'demo' && !inv.isDemo) return false;
      if (invSearch.trim()) {
        const q = invSearch.toLowerCase();
        return (
          inv.coupleTitle.toLowerCase().includes(q) ||
          inv.slug.toLowerCase().includes(q) ||
          inv.themeId.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [invitations, invFilter, invSearch]);

  const filteredRsvps = useMemo(() => {
    return rsvps.filter((r) => {
      if (rsvpSlugFilter !== 'all' && r.invitationSlug !== rsvpSlugFilter) return false;
      if (rsvpStatusFilter !== 'all' && r.attendance !== rsvpStatusFilter) return false;
      return true;
    });
  }, [rsvps, rsvpSlugFilter, rsvpStatusFilter]);

  const selectedGuestInvitation = useMemo(
    () => invitations.find((i) => i.slug === selectedGuestSlug) || invitations[0] || null,
    [invitations, selectedGuestSlug]
  );

  const parsedGuestLinks = useMemo(() => {
    if (!selectedGuestInvitation) return [];
    const lines = guestNamesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    return lines.map((guestName) => {
      const inviteUrl = buildInvitationUrl(selectedGuestInvitation.slug, guestName);
      const waMessage = (waTemplate || settings?.guestShareTemplate || '')
        .replace(/\{guestName\}/g, guestName)
        .replace(/\{coupleTitle\}/g, selectedGuestInvitation.coupleTitle)
        .replace(/\{eventDate\}/g, selectedGuestInvitation.eventDateDisplay)
        .replace(/\{inviteUrl\}/g, inviteUrl);
      return {
        guestName,
        inviteUrl,
        waMessage,
        waUrl: `https://wa.me/?text=${encodeURIComponent(waMessage)}`,
      };
    });
  }, [selectedGuestInvitation, guestNamesText, waTemplate, settings]);

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  // Editor Handlers
  const openCreateModal = () => {
    setEditingOriginalSlug(null);
    setDraft(createEmptyInvitationDraft());
    setEditorOpen(true);
  };

  const openEditModal = (inv: InvitationData) => {
    setEditingOriginalSlug(inv.slug);
    setDraft(weddingCopy(JSON.parse(JSON.stringify(inv))));
    setEditorOpen(true);
  };

  const openOrderInClientEditor = (order: OrderRecord) => {
    const matchedInv = invitations.find((i) => i.slug === order.invitationSlug);
    if (matchedInv) {
      openEditModal(matchedInv);
    } else {
      setEditingOriginalSlug(null);
      setDraft({
        ...createEmptyInvitationDraft(),
        ...order.invitationDraft,
        isDemo: false,
      });
      setEditorOpen(true);
    }
  };

  const handleUploadAsset = async (
    file: File,
    fieldKey: string,
    onDone: (url: string) => void
  ) => {
    setUploadingField(fieldKey);
    try {
      const res = await api.uploadFile(file);
      onDone(res.url);
      showToast(`Berhasil unggah ${res.originalName}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal unggah file');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSaveInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.coupleTitle?.trim()) {
      showToast('Nama pasangan / judul acara wajib diisi');
      return;
    }
    setSavingDraft(true);
    try {
      if (editingOriginalSlug) {
        await api.updateInvitation(editingOriginalSlug, draft);
        showToast('Perubahan undangan berhasil disimpan!');
      } else {
        await api.createInvitation(draft);
        setActiveTab('invitations');
        setInvFilter('all');
        showToast('Undangan klien baru berhasil dibuat & tersimpan!');
      }
      setEditorOpen(false);
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan undangan');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleDuplicate = async (inv: InvitationData) => {
    try {
      const copy = await api.duplicateInvitation(inv.slug);
      showToast(`Undangan diduplikat ke /u/${copy.slug}`);
      await loadAll();
      openEditModal(copy);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal duplikat undangan');
    }
  };

  const handleDeleteInvitation = async (inv: InvitationData) => {
    if (!window.confirm(`Hapus undangan "${inv.coupleTitle}" (/u/${inv.slug}) beserta RSVP-nya?`)) {
      return;
    }
    try {
      await api.deleteInvitation(inv.slug);
      showToast('Undangan berhasil dihapus');
      await loadAll();
    } catch {
      showToast('Gagal menghapus undangan');
    }
  };

  const handleUpdateOrderStatus = async (order: OrderRecord, status: OrderRecord['status']) => {
    try {
      const updated = await api.updateOrder(order.id, { status });
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
      setInvitations((prev) =>
        prev.map((inv) =>
          inv.slug === order.invitationSlug ? { ...inv, paymentStatus: status } : inv
        )
      );
      showToast(
        status === 'Lunas' || status === 'Selesai'
          ? `Status ${order.orderCode} LUNAS — Link Generator Tamu & Rekap RSVP klien kini AKTIF!`
          : `Status pesanan ${order.orderCode} diubah menjadi ${status}`
      );
    } catch {
      showToast('Gagal memperbarui status pesanan');
    }
  };

  const handleDeleteOrder = async (order: OrderRecord) => {
    if (!window.confirm(`Hapus catatan pesanan ${order.orderCode}?`)) return;
    try {
      await api.deleteOrder(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      showToast('Catatan pesanan dihapus');
    } catch {
      showToast('Gagal menghapus pesanan');
    }
  };

  const handleDeleteRsvp = async (id: string) => {
    try {
      await api.deleteRsvp(id);
      setRsvps((prev) => prev.filter((r) => r.id !== id));
      showToast('Ucapan RSVP dihapus');
    } catch {
      showToast('Gagal menghapus RSVP');
    }
  };

  const handleExportCsv = () => {
    const headers = ['Slug Undangan', 'Nama Tamu', 'Status Kehadiran', 'Ucapan/Pesan', 'Waktu'];
    const rows = filteredRsvps.map((r) => [
      r.invitationSlug,
      r.name,
      r.attendance,
      r.message.replace(/\r?\n/g, ' '),
      new Date(r.createdAt).toLocaleString('id-ID'),
    ]);
    const csvContent = [headers, ...rows]
      .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap-rsvp-momenta-${rsvpSlugFilter}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportBackup = () => {
    try {
      const json = exportStaticStoreBackup();
      const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-momenta-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup data undangan (.json) berhasil diunduh!');
    } catch {
      showToast('Gagal mengekspor backup');
    }
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const res = importStaticStoreBackup(text);
      await loadAll();
      showToast(
        `Backup dipulihkan: ${res.importedInvitations} undangan, ${res.importedOrders} pesanan, ${res.importedRsvps} RSVP!`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'File backup tidak valid');
    }
  };

  const handleSaveBrandSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    setSavingSettings(true);
    try {
      const saved = await api.updateSettings(settingsDraft);
      setSettings(saved);
      setWaTemplate(saved.guestShareTemplate);
      showToast('Pengaturan brand, harga & rekening berhasil tersimpan!');
    } catch {
      showToast('Gagal menyimpan pengaturan');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleCatalogFlag = async (
    item: CatalogItem,
    field: 'isNew' | 'visible' | 'featured'
  ) => {
    try {
      const updated = await api.updateCatalogItem(item.id, { [field]: !item[field] });
      setCatalog((prev) => prev.map((c) => (c.id === item.id ? { ...c, ...updated } : c)));
      showToast(`Item ${item.label} diperbarui`);
    } catch {
      showToast('Gagal memperbarui katalog');
    }
  };

  const updateEventItem = (index: number, key: keyof EventItem, value: string) => {
    setDraft((prev) => {
      const next = [...(prev.events || [])];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, events: next };
    });
  };

  const updateGiftItem = (index: number, key: keyof GiftAccount, value: string) => {
    setDraft((prev) => {
      const next = [...(prev.gifts || [])];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, gifts: next };
    });
  };

  const updateLoveStoryItem = (index: number, key: keyof LoveStoryItem, value: string) => {
    setDraft((prev) => {
      const next = [...(prev.loveStory || [])];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, loveStory: next };
    });
  };

  const buildLunasClientMessage = (
    slug: string,
    addonFlags?: {
      enableVirtualPhotobooth?: boolean;
      enableGuestDrive?: boolean;
      enableVideoLoveStory?: boolean;
    }
  ) => {
    const matchedInv = invitations.find((i) => i.slug === slug);
    const hasPhotobooth = Boolean(
      addonFlags?.enableVirtualPhotobooth ?? matchedInv?.enableVirtualPhotobooth
    );
    const hasGuestDrive = Boolean(
      addonFlags?.enableGuestDrive ?? matchedInv?.enableGuestDrive
    );
    const hasVideoLove = Boolean(
      addonFlags?.enableVideoLoveStory ?? matchedInv?.enableVideoLoveStory
    );

    const guestPortalUrl = buildClientPortalUrl(slug, 'tamu', true);
    const rsvpPortalUrl = buildClientPortalUrl(slug, 'rsvp', true);
    const tutorialUrl = resolveTutorialVideoUrl(settings?.guestTutorialVideoUrl);

    const selectedAddonLabels: string[] = [];
    if (hasPhotobooth) selectedAddonLabels.push('* Virtual Photobooth');
    if (hasGuestDrive) selectedAddonLabels.push('* Galeri Drive Foto dari HP Tamu');
    if (hasVideoLove) selectedAddonLabels.push('* Video Love Story');

    const addonNoteLines: string[] =
      selectedAddonLabels.length > 0
        ? [
            ``,
            `✨ Add-on Tambahan:`,
            ...selectedAddonLabels,
            `(Link khusus add-on akan diberikan secara mandiri oleh Admin melalui WhatsApp ya kak 🙏)`,
          ]
        : [];

    return [
      `Hallo kak, untuk undangannya sudah selesai ya 😊🙏`,
      ``,
      `📌 Penambahan Nama Tamu Undangan`,
      guestPortalUrl,
      ``,
      `🎥 Tutorial Pengisian Nama Tamu`,
      tutorialUrl,
      ``,
      `Mohon diperhatikan ya kak:`,
      ``,
      `* Pilih opsi "To" agar nama tamu muncul di luar dan dalam undangan.`,
      `* Simbol "&" belum support, jadi mohon ditulis manual.`,
      ``,
      `📊 Cek Jumlah Kehadiran Tamu`,
      rsvpPortalUrl,
      ``,
      `⚠️ Informasi Penting`,
      `Untuk Next order format / revisi mohon untuk dikirim maksimal H-2 minggu sebelum acara, agar dapat diproses dengan baik dan menghindari kendala saat hari-H.`,
      ...addonNoteLines,
    ].join('\n');
  };

  const buildLunasClientWaLink = (
    slug: string,
    customerWhatsapp?: string,
    addonFlags?: {
      enableVirtualPhotobooth?: boolean;
      enableGuestDrive?: boolean;
      enableVideoLoveStory?: boolean;
    }
  ) => {
    const msg = buildLunasClientMessage(slug, addonFlags);
    const waClean = String(customerWhatsapp || '').replace(/[^0-9]/g, '');
    const waNormalized = waClean.startsWith('0') ? `62${waClean.slice(1)}` : waClean;
    return waNormalized
      ? `https://wa.me/${waNormalized}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  // =========================================================================
  // PASSWORD LOCK SCREEN (SANDI: 054163598)
  // =========================================================================
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] px-4 py-12 text-[#1E2421]">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#DFD7C8] bg-white shadow-[0_24px_60px_-24px_rgba(30,36,33,0.32)]">
          <div className="border-b-2 border-[#C9A96E]/60 bg-[#1E2421] px-6 py-8 text-center text-[#F6EFE2]">
            <div className="flex justify-center">
              <MomentaLogo variant="cream" className="h-14 w-auto" />
            </div>
            <p className="font-jakarta mt-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#D9BC84]">
              Akses Terbatas Admin
            </p>
            <h1 className="font-cormorant mt-1 text-[30px] font-bold text-[#FAF6EE]">
              Admin Studio
            </h1>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4 p-6 sm:p-8">
            <div>
              <label className="font-jakarta mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#4E5450]">
                <Lock className="h-3.5 w-3.5 text-[#9A7B48]" />
                Sandi Halaman Admin
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoFocus
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder="Masukkan sandi admin..."
                  className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] py-3 pl-4 pr-11 text-sm tracking-widest outline-none transition focus:border-[#1E2421]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#7A7E7B] hover:text-[#1E2421]"
                  aria-label="Tampilkan sandi"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div className="font-jakarta rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="font-jakarta inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1E2421] py-3 text-sm font-bold text-[#F6EFE2] shadow-md transition hover:bg-[#2F3934]"
            >
              <Lock className="h-4 w-4 text-[#D9BC84]" />
              Masuk Admin Studio
            </button>

            <div className="pt-2 text-center">
              <Link
                to="/katalog"
                className="font-jakarta inline-flex items-center gap-1.5 text-xs font-medium text-[#636965] transition hover:text-[#1E2421]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Katalog Depan
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#1E2421]">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-[#1E2421] px-4 py-3 text-sm font-medium text-[#F6EFE2] shadow-xl ring-1 ring-[#C9A96E]/50">
          {toast}
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5DDD0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <MomentaLogo variant="dark" className="h-10 w-auto sm:h-11" />
            <div className="hidden border-l border-[#E5DDD0] pl-3 sm:block">
              <p className="font-cormorant text-[20px] font-bold leading-none text-[#1E2421]">
                Admin Studio
              </p>
              <p className="font-jakarta mt-0.5 text-[11px] text-[#7A7E7B]">
                Pesanan Masuk, Undangan Klien, Harga &amp; Rekening
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/katalog"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-xl border border-[#DFD7C8] bg-white px-3 py-2 text-xs font-medium text-[#1E2421] transition hover:bg-[#FAF8F4] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Katalog</span>
            </Link>
            <button
              type="button"
              onClick={openCreateModal}
              className="font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1E2421] px-3.5 py-2 text-xs font-semibold text-[#F6EFE2] shadow-sm transition hover:bg-[#2F3934] sm:text-sm"
            >
              <Plus className="h-4 w-4 text-[#D9BC84]" />
              Buat Undangan Klien
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Kunci & Keluar Admin"
              className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-2.5 py-2 text-xs font-medium text-[#636965] transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden md:inline">Kunci</span>
            </button>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
          {[
            { id: 'orders' as const, label: `Pesanan Masuk (${orders.length})`, icon: ShoppingBag },
            { id: 'jadwal' as const, label: 'Jadwal Photobooth', icon: Camera },
            { id: 'invitations' as const, label: 'Daftar Undangan', icon: Layers },
            { id: 'guests' as const, label: 'Generator Link Tamu WA', icon: Link2 },
            { id: 'rsvps' as const, label: `Rekap RSVP (${rsvps.length})`, icon: MessageSquareHeart },
            { id: 'brand' as const, label: 'Brand, Harga & Rekening', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`font-jakarta inline-flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition ${
                  active
                    ? 'border-[#B08D57] text-[#1E2421]'
                    : 'border-transparent text-[#6E7370] hover:text-[#1E2421]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        {IS_STATIC_MODE && STORAGE_MODE === 'cloud' && (
          <div className="font-jakarta mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-900">
            <span>
              <strong>Cloud Database Aktif (Supabase):</strong> Semua undangan klien, pesanan masuk, dan rekap RSVP tersimpan permanen di server cloud dan otomatis sinkron di semua HP &amp; Laptop.
            </span>
          </div>
        )}

        {IS_STATIC_MODE && STORAGE_MODE === 'local' && (
          <div className="font-jakarta mb-5 flex flex-col gap-3 rounded-xl border border-[#D8CCB7] bg-[#FAF6EE] px-4 py-3.5 text-xs leading-relaxed text-[#5A4B31] sm:flex-row sm:items-center sm:justify-between">
            <div>
              <strong>Mode Browser Lokal (GitHub Pages):</strong> Data tersimpan permanen di browser perangkat ini (tidak hilang saat refresh/update). Untuk sinkron otomatis lintas HP &amp; Laptop (agar link undangan &amp; RSVP klien bisa dibuka dari HP mana pun), aktifkan <strong>Cloud Database Supabase (Gratis)</strong> atau gunakan tombol Backup/Impor.
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#C8B99B] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1E2421] hover:bg-[#F3EDE0]"
              >
                <Download className="h-3.5 w-3.5" />
                Backup Data
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1E2421] px-3 py-1.5 text-[11px] font-semibold text-[#F6EFE2] hover:bg-[#2F3934]">
                <Upload className="h-3.5 w-3.5 text-[#D9BC84]" />
                Impor Backup
                <input
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleImportBackup(f);
                    e.currentTarget.value = '';
                  }}
                />
              </label>
            </div>
          </div>
        )}

        {/* KPI Strip */}
        <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-xs">
            <p className="font-jakarta text-xs font-medium text-[#7A7E7B]">Pesanan Masuk</p>
            <p className="font-cormorant mt-1 text-3xl font-bold text-[#1E2421]">
              {stats.totalOrders}
            </p>
            <p className="font-jakarta mt-0.5 text-[11px] text-[#9A7B48]">
              {stats.pendingOrders} menunggu pembayaran
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-xs">
            <p className="font-jakarta text-xs font-medium text-[#7A7E7B]">Total Undangan</p>
            <p className="font-cormorant mt-1 text-3xl font-bold text-[#1E2421]">
              {stats.totalInv}
            </p>
            <p className="font-jakarta mt-0.5 text-[11px] text-[#7A7E7B]">
              {stats.clientInv} klien • {stats.totalInv - stats.clientInv} demo tema
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-xs">
            <p className="font-jakarta text-xs font-medium text-[#7A7E7B]">Tema Katalog Aktif</p>
            <p className="font-cormorant mt-1 text-3xl font-bold text-[#1E2421]">
              {catalog.filter((c) => c.visible).length}
            </p>
            <p className="font-jakarta mt-0.5 text-[11px] text-[#7A7E7B]">
              Wedding, Animasi &amp; Non Wedding
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-xs">
            <p className="font-jakarta text-xs font-medium text-[#7A7E7B]">Total RSVP &amp; Ucapan</p>
            <p className="font-cormorant mt-1 text-3xl font-bold text-[#748274]">
              {stats.totalRsvp}
            </p>
            <p className="font-jakarta mt-0.5 text-[11px] text-[#7A7E7B]">Terkumpul dari tamu</p>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#E5DDD0] bg-white p-12 text-center text-sm text-[#7A7E7B]">
            Memuat data studio...
          </div>
        ) : activeTab === 'jadwal' ? (
          <BookingAdmin />
        ) : activeTab === 'orders' ? (
          /* ==========================================
             TAB 0: PESANAN MASUK (SINKRON DENGAN FORM PEMESANAN)
             ========================================== */
          <section className="rounded-2xl border border-[#E5DDD0] bg-white shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE9DD] p-4 sm:p-5">
              <div>
                <h2 className="font-cormorant text-[24px] font-bold text-[#1E2421]">
                  Pesanan Masuk dari Halaman Pemesanan
                </h2>
                <p className="font-jakarta text-xs text-[#7A7E7B]">
                  Setiap pesanan otomatis tersinkron ke daftar <strong>Buat Undangan Klien Baru</strong>.
                </p>
              </div>
              <Link
                to="/pesan"
                target="_blank"
                className="font-jakarta inline-flex items-center gap-1.5 rounded-xl border border-[#D8CCB7] bg-[#FAF6EE] px-3.5 py-2 text-xs font-semibold text-[#1E2421] hover:border-[#1E2421]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Buka Halaman Pemesanan
              </Link>
            </div>

            <div className="divide-y divide-[#EFE9DD]">
              {orders.length === 0 ? (
                <div className="p-12 text-center">
                  <ShoppingBag className="mx-auto h-10 w-10 text-[#C9A96E]" />
                  <p className="font-cormorant mt-3 text-2xl font-bold text-[#1E2421]">
                    Belum Ada Pesanan Masuk
                  </p>
                  <p className="font-jakarta mx-auto mt-1 max-w-md text-xs text-[#7A7E7B]">
                    Saat klien mengisi halaman pemesanan (<code>/pesan</code>), pesanan beserta draft undangannya akan otomatis muncul di sini dan siap langsung diedit di <strong>Buat Undangan Klien Baru</strong>.
                  </p>
                </div>
              ) : (
                orders.map((order) => {
                  const isLunas = order.status === 'Lunas' || order.status === 'Selesai';
                  const guestPortalUrl = buildClientPortalUrl(order.invitationSlug, 'tamu', true);
                  const rsvpPortalUrl = buildClientPortalUrl(order.invitationSlug, 'rsvp', true);
                  const coupleTitle = order.invitationDraft?.coupleTitle || order.customerName;

                  return (
                    <div
                      key={order.id}
                      className="space-y-3 p-4 transition hover:bg-[#FAF8F4] sm:p-5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-jakarta rounded-full bg-[#1E2421] px-2.5 py-0.5 text-[11px] font-bold text-[#DFC38D]">
                              {order.orderCode}
                            </span>
                            <h3 className="font-cormorant text-[22px] font-bold text-[#1E2421]">
                              {coupleTitle}
                            </h3>
                            <span className="font-jakarta rounded-full bg-[#FAF6EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#8E6F3A] ring-1 ring-[#C9A96E]/40">
                              {order.themeName}
                            </span>
                          </div>
                          <p className="font-jakarta text-xs text-[#5C625E]">
                            Pemesan: <strong>{order.customerName}</strong> ({order.customerWhatsapp}) •
                            Transfer: <strong>{order.selectedBank}</strong> • Total:{' '}
                            <strong className="text-[#1E2421]">{formatRupiah(order.totalPrice)}</strong>
                          </p>
                          {order.selectedAddonNames?.length > 0 && (
                            <p className="font-jakarta text-[11px] font-medium text-[#8E6F3A]">
                              Tambahan: {order.selectedAddonNames.join(' • ')}
                            </p>
                          )}
                          {order.notes && (
                            <p className="font-jakarta text-xs italic text-[#7A7E7B]">
                              Catatan: “{order.notes}”
                            </p>
                          )}
                          <p className="font-jakarta text-[11px] text-[#949895]">
                            {new Date(order.createdAt).toLocaleString('id-ID')} • Link: /u/
                            {order.invitationSlug}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleUpdateOrderStatus(
                                order,
                                e.target.value as OrderRecord['status']
                              )
                            }
                            className={`font-jakarta cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold outline-none ${
                              order.status === 'Selesai'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : order.status === 'Lunas'
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                : 'border-amber-200 bg-amber-50 text-amber-800'
                            }`}
                          >
                            <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
                            <option value="Lunas">Lunas (Aktifkan Portal Klien)</option>
                            <option value="Selesai">Selesai</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => openOrderInClientEditor(order)}
                            className="font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1E2421] px-3 py-1.5 text-xs font-semibold text-[#F6EFE2] hover:bg-[#2F3934]"
                          >
                            <Edit3 className="h-3.5 w-3.5 text-[#D9BC84]" />
                            Edit Undangan Klien
                          </button>

                          <a
                            href={buildInvitationUrl(order.invitationSlug)}
                            target="_blank"
                            rel="noreferrer"
                            className="font-jakarta inline-flex items-center gap-1 rounded-lg border border-[#DFD7C8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1E2421] hover:bg-[#FAF8F4]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Buka
                          </a>

                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(order)}
                            className="cursor-pointer rounded-lg p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                            title="Hapus catatan pesanan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Portal Klien Lunas Bar */}
                      {isLunas ? (
                        <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/75 px-3.5 py-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-jakarta inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                              <CheckCircle2 className="h-4 w-4" />
                              Lunas — Link Khusus Klien Aktif:
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => copyText(`ord-tamu-${order.id}`, guestPortalUrl)}
                                className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                              >
                                {copiedKey === `ord-tamu-${order.id}` ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Link2 className="h-3 w-3" />
                                )}
                                Salin Link Generator Tamu
                              </button>
                              <button
                                type="button"
                                onClick={() => copyText(`ord-rsvp-${order.id}`, rsvpPortalUrl)}
                                className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                              >
                                {copiedKey === `ord-rsvp-${order.id}` ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <MessageSquareHeart className="h-3 w-3" />
                                )}
                                Salin Link RSVP
                              </button>
                              {order.selectedAddonIds?.includes('virtual-photobooth') && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    copyText(
                                      `ord-pb-${order.id}`,
                                      buildAddonPortalUrl(order.invitationSlug, 'photobooth', true)
                                    )
                                  }
                                  className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                                >
                                  {copiedKey === `ord-pb-${order.id}` ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Camera className="h-3 w-3" />
                                  )}
                                  Link Photobooth
                                </button>
                              )}
                              {order.selectedAddonIds?.includes('guest-drive') && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    copyText(
                                      `ord-drv-${order.id}`,
                                      buildAddonPortalUrl(order.invitationSlug, 'galeri', true)
                                    )
                                  }
                                  className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                                >
                                  {copiedKey === `ord-drv-${order.id}` ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <FolderUp className="h-3 w-3" />
                                  )}
                                  Link Galeri Drive
                                </button>
                              )}
                              {order.selectedAddonIds?.includes('video-lovestory') && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    copyText(
                                      `ord-vid-${order.id}`,
                                      buildAddonPortalUrl(order.invitationSlug, 'video', true)
                                    )
                                  }
                                  className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                                >
                                  {copiedKey === `ord-vid-${order.id}` ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Film className="h-3 w-3" />
                                  )}
                                  Link Video Love Story
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  copyText(
                                    `ord-msg-${order.id}`,
                                    buildLunasClientMessage(order.invitationSlug, {
                                      enableVirtualPhotobooth:
                                        order.selectedAddonIds?.includes('virtual-photobooth'),
                                      enableGuestDrive:
                                        order.selectedAddonIds?.includes('guest-drive'),
                                      enableVideoLoveStory:
                                        order.selectedAddonIds?.includes('video-lovestory'),
                                    })
                                  )
                                }
                                className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                              >
                                {copiedKey === `ord-msg-${order.id}` ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                                Salin Pesan Selesai
                              </button>
                              <a
                                href={buildLunasClientWaLink(
                                  order.invitationSlug,
                                  order.customerWhatsapp,
                                  {
                                    enableVirtualPhotobooth:
                                      order.selectedAddonIds?.includes('virtual-photobooth'),
                                    enableGuestDrive:
                                      order.selectedAddonIds?.includes('guest-drive'),
                                    enableVideoLoveStory:
                                      order.selectedAddonIds?.includes('video-lovestory'),
                                  }
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="font-jakarta inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                Kirim WA Klien
                              </a>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="font-jakarta flex items-center gap-1.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2 text-[11px] text-amber-900">
                          <Lock className="h-3.5 w-3.5 shrink-0" />
                          Ubah status ke <strong>Lunas</strong> untuk membuka &amp; mengirim Link Generator Nama Tamu (+ Video Tutorial) dan Link Rekap RSVP kepada klien.
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        ) : activeTab === 'invitations' ? (
          /* ==========================================
             TAB 1: INVITATIONS LIST & QUICK ACTIONS
             ========================================== */
          <section className="rounded-2xl border border-[#E5DDD0] bg-white shadow-xs">
            <div className="flex flex-col gap-3 border-b border-[#EFE9DD] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                {(['all', 'client', 'demo'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setInvFilter(f)}
                    className={`font-jakarta cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      invFilter === f
                        ? 'bg-[#1E2421] text-[#F6EFE2]'
                        : 'bg-[#F4F0E8] text-[#5C625E] hover:bg-[#EAE3D5]'
                    }`}
                  >
                    {f === 'all' ? 'Semua' : f === 'client' ? 'Undangan Klien' : 'Demo Katalog'}
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={invSearch}
                onChange={(e) => setInvSearch(e.target.value)}
                placeholder="Cari nama pasangan, slug, atau tema..."
                className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-2 text-sm outline-none focus:border-[#1E2421] sm:w-72"
              />
            </div>

            <div className="divide-y divide-[#EFE9DD]">
              {filteredInvitations.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#7A7E7B]">
                  Belum ada undangan pada filter ini. Klik <strong>Buat Undangan Klien</strong> atau duplikat dari salah satu tema demo.
                </div>
              ) : (
                filteredInvitations.map((inv) => {
                  const preset = getThemePreset(inv.themeId);
                  return (
                    <div
                      key={inv.id}
                      className="flex flex-col gap-4 p-4 transition hover:bg-[#FAF8F4] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-neutral-200 shadow-xs">
                          <img
                            src={assetUrl(inv.coverSlides?.[0] || '/images/couple-floral-cover.jpg')}
                            alt={inv.coupleTitle}
                            className="h-full w-full object-cover"
                          />
                          <span
                            className="absolute bottom-1 right-1 h-3 w-3 rounded-full border border-white"
                            style={{ backgroundColor: preset.primaryBg }}
                            title={preset.name}
                          />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-cormorant text-[20px] font-bold text-[#1E2421]">
                              {inv.coupleTitle}
                            </h3>
                            <span
                              className={`font-jakarta rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                inv.isDemo
                                  ? 'bg-neutral-100 text-neutral-600'
                                  : 'bg-[#1E2421] text-[#DFC38D]'
                              }`}
                            >
                              {inv.isDemo ? 'Demo' : 'Klien'}
                            </span>
                            <span className="font-jakarta rounded-full bg-[#FAF6EE] px-2.5 py-0.5 text-[11px] font-medium text-[#8E6F3A]">
                              {preset.name} • {preset.styleBadge}
                            </span>
                            <span
                              className={`font-jakarta rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                inv.paymentStatus === 'Lunas' || inv.paymentStatus === 'Selesai'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {inv.paymentStatus || (inv.isDemo ? 'Lunas' : 'Menunggu Pembayaran')}
                            </span>
                          </div>
                          <p className="font-jakarta mt-0.5 text-xs text-[#7A7E7B]">
                            /u/{inv.slug} • {inv.eventDateDisplay} •{' '}
                            <strong className="text-[#1E2421]">{inv.rsvpStats?.total || 0}</strong> RSVP
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <a
                          href={buildInvitationUrl(inv.slug)}
                          target="_blank"
                          rel="noreferrer"
                          className="font-jakarta inline-flex items-center gap-1 rounded-lg border border-[#DFD7C8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1E2421] hover:bg-[#FAF8F4]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Buka
                        </a>
                        {(inv.paymentStatus === 'Lunas' ||
                          inv.paymentStatus === 'Selesai' ||
                          inv.isDemo) && (
                          <>
                            <a
                              href={buildClientPortalUrl(inv.slug, 'tamu', true)}
                              target="_blank"
                              rel="noreferrer"
                              className="font-jakarta inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100"
                              title="Buka Kirim Undangan (?id=)"
                            >
                              <Link2 className="h-3.5 w-3.5" />
                              Kirim Undangan
                            </a>
                            <a
                              href={buildClientPortalUrl(inv.slug, 'rsvp', true)}
                              target="_blank"
                              rel="noreferrer"
                              className="font-jakarta inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 ring-1 ring-indigo-200 hover:bg-indigo-100"
                              title="Buka Event RSVP Dashboard (?id=)"
                            >
                              <MessageSquareHeart className="h-3.5 w-3.5" />
                              Cek RSVP
                            </a>
                            {inv.enableVirtualPhotobooth && (
                              <a
                                href={buildAddonPortalUrl(inv.slug, 'photobooth', true)}
                                target="_blank"
                                rel="noreferrer"
                                className="font-jakarta inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                                title="Buka Link Khusus Pengantin — Virtual Photobooth"
                              >
                                <Camera className="h-3.5 w-3.5" />
                                Photobooth
                              </a>
                            )}
                            {inv.enableGuestDrive && (
                              <a
                                href={buildAddonPortalUrl(inv.slug, 'galeri', true)}
                                target="_blank"
                                rel="noreferrer"
                                className="font-jakarta inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                                title="Buka Link Khusus Pengantin — Galeri Drive Tamu"
                              >
                                <FolderUp className="h-3.5 w-3.5" />
                                Galeri Drive
                              </a>
                            )}
                            {inv.enableVideoLoveStory && (
                              <a
                                href={buildAddonPortalUrl(inv.slug, 'video', true)}
                                target="_blank"
                                rel="noreferrer"
                                className="font-jakarta inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                                title="Buka Link Khusus Pengantin — Video Love Story"
                              >
                                <Film className="h-3.5 w-3.5" />
                                Video Story
                              </a>
                            )}
                            <a
                              href={buildAddonSpecialWaUrl({
                                addonName: 'Virtual Photobooth / Add-on Khusus Pengantin',
                                coupleTitle: inv.coupleTitle,
                                slug: inv.slug,
                                adminWa: settings?.whatsappNumber,
                              })}
                              target="_blank"
                              rel="noreferrer"
                              className="font-jakarta inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                              title="Kirim pesan khusus Add-on ke WA +62 857-0856-1320"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              WA Add-on
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                copyText(`inv-wa-${inv.slug}`, buildLunasClientMessage(inv.slug, inv))
                              }
                              className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#1E2421] px-2.5 py-1.5 text-xs font-semibold text-[#DFC38D] hover:bg-[#2F3934]"
                              title="Salin format pesan WA Selesai untuk dikirim ke klien"
                            >
                              {copiedKey === `inv-wa-${inv.slug}` ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              Salin Pesan WA
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(inv)}
                          className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DFD7C8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1E2421] hover:bg-[#FAF8F4]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(inv)}
                          className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DFD7C8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1E2421] hover:bg-[#FAF8F4]"
                          title="Duplikat menjadi undangan klien baru"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Duplikat
                        </button>
                        {!inv.isDemo && (
                          <button
                            type="button"
                            onClick={() => handleDeleteInvitation(inv)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        ) : activeTab === 'guests' ? (
          /* ==========================================
             TAB 2: BULK WHATSAPP GUEST LINK GENERATOR
             ========================================== */
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs lg:col-span-5">
              <div>
                <h2 className="font-cormorant text-[24px] font-bold text-[#1E2421]">
                  Generator Link Tamu (?to=)
                </h2>
                <p className="font-jakarta mt-1 text-xs text-[#7A7E7B]">
                  Masukkan daftar nama tamu (satu per baris) untuk menghasilkan link undangan personal dan pesan broadcast WhatsApp.
                </p>
              </div>

              <div>
                <label className="font-jakarta mb-1.5 block text-xs font-semibold text-[#4E5450]">
                  Pilih Undangan
                </label>
                <select
                  value={selectedGuestSlug}
                  onChange={(e) => setSelectedGuestSlug(e.target.value)}
                  className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#1E2421]"
                >
                  {invitations.map((inv) => (
                    <option key={inv.slug} value={inv.slug}>
                      {inv.coupleTitle} (/u/{inv.slug})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-jakarta mb-1.5 block text-xs font-semibold text-[#4E5450]">
                  Daftar Nama Tamu (1 nama per baris)
                </label>
                <textarea
                  rows={5}
                  value={guestNamesText}
                  onChange={(e) => setGuestNamesText(e.target.value)}
                  className="font-jakarta w-full rounded-lg border border-[#DED6C7] p-3 text-sm outline-none focus:border-[#1E2421]"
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
                  className="font-jakarta w-full rounded-lg border border-[#DED6C7] p-3 text-xs leading-relaxed outline-none focus:border-[#1E2421]"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-cormorant text-[22px] font-bold text-[#1E2421]">
                  Hasil Link Personal ({parsedGuestLinks.length} Tamu)
                </h3>
                {selectedGuestInvitation && (
                  <span className="font-jakarta rounded-full bg-[#FAF6EE] px-3 py-1 text-xs font-semibold text-[#8E6F3A]">
                    {selectedGuestInvitation.coupleTitle}
                  </span>
                )}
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
                          className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DFD7C8] bg-white px-2.5 py-1 text-xs font-medium text-[#1E2421] hover:bg-neutral-50"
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
                          className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DFD7C8] bg-white px-2.5 py-1 text-xs font-medium text-[#1E2421] hover:bg-neutral-50"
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
                          className="font-jakarta inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Send className="h-3 w-3" />
                          Kirim WA
                        </a>
                        <a
                          href={item.inviteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#1E2421] px-2.5 py-1 text-xs font-medium text-white hover:bg-black"
                        >
                          <ExternalLink className="h-3 w-3" />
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
        ) : activeTab === 'rsvps' ? (
          /* ==========================================
             TAB 3: RSVP & WISHES RECAP + CSV EXPORT
             ========================================== */
          <section className="rounded-2xl border border-[#E5DDD0] bg-white shadow-xs">
            <div className="flex flex-col gap-3 border-b border-[#EFE9DD] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={rsvpSlugFilter}
                  onChange={(e) => setRsvpSlugFilter(e.target.value)}
                  className="font-jakarta rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-xs font-medium outline-none focus:border-[#1E2421]"
                >
                  <option value="all">Semua Undangan</option>
                  {invitations.map((inv) => (
                    <option key={inv.slug} value={inv.slug}>
                      {inv.coupleTitle} (/u/{inv.slug})
                    </option>
                  ))}
                </select>
                <select
                  value={rsvpStatusFilter}
                  onChange={(e) =>
                    setRsvpStatusFilter(e.target.value as 'all' | 'Hadir' | 'Tidak Hadir')
                  }
                  className="font-jakarta rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-xs font-medium outline-none focus:border-[#1E2421]"
                >
                  <option value="all">Semua Status</option>
                  <option value="Hadir">Hadir</option>
                  <option value="Tidak Hadir">Tidak Hadir</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                className="font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1E2421] px-3.5 py-2 text-xs font-semibold text-[#F6EFE2] hover:bg-[#2F3934]"
              >
                <Download className="h-3.5 w-3.5 text-[#D9BC84]" />
                Export CSV ({filteredRsvps.length})
              </button>
            </div>

            <div className="divide-y divide-[#EFE9DD]">
              {filteredRsvps.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#7A7E7B]">
                  Belum ada konfirmasi RSVP yang cocok dengan filter ini.
                </div>
              ) : (
                filteredRsvps.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-start justify-between gap-4 p-4 hover:bg-[#FAF8F4]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-jakarta text-sm font-semibold text-[#1E2421]">
                          {r.name}
                        </span>
                        <span
                          className={`font-jakarta rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            r.attendance === 'Hadir'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-neutral-100 text-neutral-600'
                          }`}
                        >
                          {r.attendance}
                        </span>
                        <span className="font-jakarta rounded bg-[#FAF6EE] px-2 py-0.5 text-[11px] text-[#8E6F3A]">
                          /u/{r.invitationSlug}
                        </span>
                      </div>
                      <p className="font-jakarta mt-1 text-sm text-[#4E5450]">
                        {r.message || <em className="text-neutral-400">(Tanpa ucapan)</em>}
                      </p>
                      <p className="font-jakarta mt-1 text-[11px] text-[#949895]">
                        {new Date(r.createdAt).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteRsvp(r.id)}
                      className="cursor-pointer rounded-lg p-2 text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                      title="Hapus ucapan"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        ) : (
          /* ==========================================
             TAB 4: BRAND, PRICING PACKAGES, ADMIN BANK ACCOUNTS & CATALOG
             ========================================== */
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {settingsDraft && (
              <form
                onSubmit={handleSaveBrandSettings}
                className="space-y-5 rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs lg:col-span-6"
              >
                <div className="border-b border-[#EFE9DD] pb-3">
                  <h2 className="font-cormorant text-[24px] font-bold text-[#1E2421]">
                    Pengaturan Brand, Harga &amp; Rekening Admin
                  </h2>
                  <p className="font-jakarta text-xs text-[#7A7E7B]">
                    Ganti nomor WA admin, daftar harga paket, dan rekening pembayaran (<code>xxxx</code>) di sini.
                  </p>
                </div>

                {/* Live Logo Preview */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5DDD0] bg-[#F8F6F1] p-4">
                    <MomentaLogo variant="dark" className="h-12 w-auto" />
                    <span className="font-jakarta mt-2 text-[10px] text-[#7A7E7B]">Logo Terang</span>
                  </div>
                  <div className="flex flex-col items-center justify-center rounded-xl bg-[#1E2421] p-4">
                    <MomentaLogo variant="cream" className="h-12 w-auto" />
                    <span className="font-jakarta mt-2 text-[10px] text-[#D9BC84]">
                      Header Katalog &amp; Footer
                    </span>
                  </div>
                </div>

                <div>
                  <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                    Nama Brand Lengkap
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.brandName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, brandName: e.target.value })
                    }
                    className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-2 text-sm outline-none focus:border-[#1E2421]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                      Nomor WhatsApp Admin (628...)
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.whatsappNumber}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                      }
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-2 text-sm outline-none focus:border-[#1E2421]"
                    />
                  </div>
                  <div>
                    <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                      Username Instagram
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.instagramHandle}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, instagramHandle: e.target.value })
                      }
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-2 text-sm outline-none focus:border-[#1E2421]"
                    />
                  </div>
                </div>

                {/* Admin Payment Accounts Editor (replace xxxx here!) */}
                <div className="space-y-2.5 rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-jakarta flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8E6F3A]">
                      <Building2 className="h-3.5 w-3.5" />
                      Rekening Pembayaran Admin
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setSettingsDraft({
                          ...settingsDraft,
                          paymentAccounts: [
                            ...(settingsDraft.paymentAccounts || []),
                            { bank: 'Bank Baru', accountNumber: 'xxxx', accountHolder: 'Momenta Photobooth' },
                          ],
                        })
                      }
                      className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D8CCB7] bg-white px-2 py-1 text-[11px] font-semibold text-[#1E2421]"
                    >
                      <Plus className="h-3 w-3" /> Tambah
                    </button>
                  </div>

                  {(settingsDraft.paymentAccounts || []).map((acc, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-1.5">
                      <input
                        type="text"
                        placeholder="Bank / E-Wallet"
                        value={acc.bank}
                        onChange={(e) => {
                          const next = [...settingsDraft.paymentAccounts];
                          next[idx] = { ...next[idx], bank: e.target.value };
                          setSettingsDraft({ ...settingsDraft, paymentAccounts: next });
                        }}
                        className="font-jakarta col-span-4 rounded-lg border border-[#DED6C7] bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="No. Rekening"
                        value={acc.accountNumber}
                        onChange={(e) => {
                          const next = [...settingsDraft.paymentAccounts];
                          next[idx] = { ...next[idx], accountNumber: e.target.value };
                          setSettingsDraft({ ...settingsDraft, paymentAccounts: next });
                        }}
                        className="font-jakarta col-span-4 rounded-lg border border-[#DED6C7] bg-white px-2.5 py-1.5 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        placeholder="Atas Nama"
                        value={acc.accountHolder}
                        onChange={(e) => {
                          const next = [...settingsDraft.paymentAccounts];
                          next[idx] = { ...next[idx], accountHolder: e.target.value };
                          setSettingsDraft({ ...settingsDraft, paymentAccounts: next });
                        }}
                        className="font-jakarta col-span-3 rounded-lg border border-[#DED6C7] bg-white px-2 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSettingsDraft({
                            ...settingsDraft,
                            paymentAccounts: settingsDraft.paymentAccounts.filter((_, i) => i !== idx),
                          })
                        }
                        className="col-span-1 flex cursor-pointer items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Flat Base Price & 3 Add-ons Editor */}
                <div className="space-y-3 rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] p-4">
                  <h3 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#8E6F3A]">
                    Harga Flat &amp; 3 Opsi Tambahan (Add-ons)
                  </h3>
                  <div>
                    <label className="font-jakarta mb-1 block text-[11px] font-semibold text-[#4E5450]">
                      Harga Dasar Semua Tema (Rp)
                    </label>
                    <input
                      type="number"
                      value={settingsDraft.basePrice ?? 100000}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          basePrice: Number(e.target.value || 0),
                        })
                      }
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm font-bold"
                    />
                  </div>

                  {(settingsDraft.addons || []).map((addon, idx) => (
                    <div
                      key={addon.id}
                      className="space-y-1.5 rounded-lg border border-[#E5DDD0] bg-white p-2.5"
                    >
                      <div className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={addon.name}
                          onChange={(e) => {
                            const next = [...settingsDraft.addons];
                            next[idx] = { ...next[idx], name: e.target.value };
                            setSettingsDraft({ ...settingsDraft, addons: next });
                          }}
                          className="font-jakarta col-span-7 rounded-lg border border-[#DED6C7] px-2.5 py-1.5 text-xs font-semibold"
                        />
                        <input
                          type="number"
                          value={addon.price}
                          onChange={(e) => {
                            const next = [...settingsDraft.addons];
                            next[idx] = { ...next[idx], price: Number(e.target.value || 0) };
                            setSettingsDraft({ ...settingsDraft, addons: next });
                          }}
                          className="font-jakarta col-span-5 rounded-lg border border-[#DED6C7] px-2.5 py-1.5 text-xs font-bold"
                        />
                      </div>
                      {addon.id === 'video-lovestory' && (
                        <input
                          type="url"
                          placeholder="URL Contoh Video Love Story (Google Drive / YouTube)"
                          value={addon.sampleUrl || ''}
                          onChange={(e) => {
                            const next = [...settingsDraft.addons];
                            next[idx] = { ...next[idx], sampleUrl: e.target.value };
                            setSettingsDraft({ ...settingsDraft, addons: next });
                          }}
                          className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-2.5 py-1.5 text-[11px]"
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Video Tutorial Generator Tamu URL */}
                <div className="rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] p-4">
                  <label className="font-jakarta mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8E6F3A]">
                    <Video className="h-3.5 w-3.5" />
                    Link Video Tutorial Generator Link Tamu (Opsional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://drive.google.com/file/d/... atau YouTube (kosongkan = pakai panduan visual bawaan)"
                    value={settingsDraft.guestTutorialVideoUrl || ''}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        guestTutorialVideoUrl: e.target.value,
                      })
                    }
                    className="font-jakarta mt-1.5 w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="font-jakarta inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1E2421] py-3 text-sm font-semibold text-[#F6EFE2] shadow transition hover:bg-[#2F3934] disabled:opacity-50"
                >
                  <Save className="h-4 w-4 text-[#D9BC84]" />
                  {savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan Brand, Harga & Rekening'}
                </button>
              </form>
            )}

            <div className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs lg:col-span-6">
              <h2 className="font-cormorant text-[24px] font-bold text-[#1E2421]">
                Kelola Katalog Tema ({catalog.length})
              </h2>
              <p className="font-jakarta mt-0.5 text-xs text-[#7A7E7B]">
                Atur badge <strong>Terbaru</strong> atau tampilkan/sembunyikan tema dari halaman katalog depan.
              </p>

              <div className="mt-4 divide-y divide-[#EFE9DD]">
                {catalog.map((item) => {
                  const preset = getThemePreset(item.themeId);
                  return (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="h-8 w-8 rounded-lg border border-black/10 shadow-xs"
                          style={{ backgroundColor: preset.primaryBg }}
                        />
                        <div>
                          <p className="font-jakarta text-sm font-semibold text-[#1E2421]">
                            {item.subtitle}{' '}
                            <span className="font-normal text-[#7A7E7B]">({item.label})</span>
                          </p>
                          <p className="font-jakarta text-[11px] uppercase tracking-wider text-[#949895]">
                            {item.category}
                            {item.subcategory ? ` / ${item.subcategory}` : ''} • /u/{item.demoSlug}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleCatalogFlag(item, 'isNew')}
                          className={`font-jakarta cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                            item.isNew
                              ? 'border-[#1E2421] bg-[#1E2421] text-[#DFC38D]'
                              : 'border-[#DFD7C8] bg-white text-[#7A7E7B]'
                          }`}
                        >
                          Terbaru
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleCatalogFlag(item, 'visible')}
                          className={`font-jakarta cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                            item.visible
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-neutral-200 bg-neutral-100 text-neutral-400'
                          }`}
                        >
                          {item.visible ? 'Tampil' : 'Tersembunyi'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ==========================================
          CREATE / EDIT CLIENT INVITATION MODAL
         ========================================== */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-6">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EFE9DD] bg-[#1E2421] px-5 py-4 text-[#F6EFE2]">
              <div>
                <h2 className="font-cormorant text-[24px] font-bold">
                  {editingOriginalSlug
                    ? `Edit Undangan Klien: ${draft.coupleTitle}`
                    : 'Buat Undangan Klien Baru'}
                </h2>
                <p className="font-jakarta text-xs text-[#D9BC84]">
                  Tersinkron otomatis dengan Halaman Pemesanan — tinggal lengkapi foto &amp; klik Simpan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="cursor-pointer rounded-full p-2 text-white/75 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveInvitation}
              className="flex-1 space-y-6 overflow-y-auto px-5 py-5"
            >
              {/* 1. Theme & Basic Slug */}
              <div className="space-y-3 rounded-xl border border-[#E5DDD0] bg-[#FAF8F4] p-4">
                <h3 className="font-jakarta flex items-center gap-2 text-sm font-bold text-[#1E2421]">
                  <Sparkles className="h-4 w-4 text-[#B08D57]" />
                  1. Pilih Tema &amp; URL Undangan
                </h3>

                {/* Payment Status & 3 Add-ons Controls inside Admin Modal */}
                <div className="space-y-3 rounded-lg border border-[#DFD7C8] bg-white p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-jakarta text-xs font-bold text-[#1E2421]">
                      Status Pembayaran (Membuka Portal Generator Tamu &amp; RSVP Klien):
                    </span>
                    <select
                      value={draft.paymentStatus || 'Menunggu Pembayaran'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          paymentStatus: e.target.value as InvitationData['paymentStatus'],
                        })
                      }
                      className="font-jakarta rounded-lg border border-[#DED6C7] bg-[#FAF8F4] px-3 py-1.5 text-xs font-bold text-[#1E2421]"
                    >
                      <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
                      <option value="Lunas">Lunas (Aktifkan Portal Klien)</option>
                      <option value="Selesai">Selesai</option>
                    </select>
                  </div>

                  <div className="space-y-2 border-t border-[#EFE9DD] pt-2.5">
                    <p className="font-jakarta text-[11px] font-bold uppercase tracking-wider text-[#8E6F3A]">
                      Opsi Tambahan — Aktifkan Link Khusus Pengantin (Terpisah dari Undangan):
                    </p>
                    <label className="font-jakarta flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1E2421]">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.enableVirtualPhotobooth)}
                        onChange={(e) =>
                          setDraft({ ...draft, enableVirtualPhotobooth: e.target.checked })
                        }
                        className="accent-[#1E2421]"
                      />
                      <Camera className="h-3.5 w-3.5 text-[#9A7B48]" />
                      + Virtual Photobooth (50k)
                    </label>

                    <div className="space-y-1.5">
                      <label className="font-jakarta flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1E2421]">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.enableGuestDrive)}
                          onChange={(e) =>
                            setDraft({ ...draft, enableGuestDrive: e.target.checked })
                          }
                          className="accent-[#1E2421]"
                        />
                        <FolderUp className="h-3.5 w-3.5 text-[#9A7B48]" />
                        + Galeri Drive Foto dari HP Tamu (50k)
                      </label>
                      {draft.enableGuestDrive && (
                        <input
                          type="url"
                          placeholder="Tempel link folder Google Drive upload tamu (https://drive.google.com/...)"
                          value={draft.guestDriveUrl || ''}
                          onChange={(e) => setDraft({ ...draft, guestDriveUrl: e.target.value })}
                          className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-1.5 text-xs"
                        />
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-jakarta flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1E2421]">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.enableVideoLoveStory)}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              enableVideoLoveStory: e.target.checked,
                              videoLoveStoryUrl:
                                e.target.checked && !draft.videoLoveStoryUrl
                                  ? SAMPLE_VIDEO_LOVESTORY_URL
                                  : draft.videoLoveStoryUrl,
                            })
                          }
                          className="accent-[#1E2421]"
                        />
                        <Film className="h-3.5 w-3.5 text-[#9A7B48]" />
                        + Video Love Story (35k)
                      </label>
                      {draft.enableVideoLoveStory && (
                        <input
                          type="url"
                          placeholder="Tempel link video Google Drive / YouTube..."
                          value={draft.videoLoveStoryUrl || ''}
                          onChange={(e) =>
                            setDraft({ ...draft, videoLoveStoryUrl: e.target.value })
                          }
                          className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-1.5 text-xs"
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                      Nama Pasangan / Acara *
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
                          slug: editingOriginalSlug
                            ? prev.slug
                            : title
                                .toLowerCase()
                                .replace(/[^a-z0-9\s-]/g, '')
                                .trim()
                                .replace(/\s+/g, '-'),
                        }));
                      }}
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm outline-none focus:border-[#1E2421]"
                    />
                  </div>
                  <div>
                    <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                      Link URL (/u/slug)
                    </label>
                    <input
                      type="text"
                      placeholder="yuni-sury"
                      value={draft.slug || ''}
                      onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm outline-none focus:border-[#1E2421]"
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
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm outline-none focus:border-[#1E2421]"
                    >
                      <option value="wedding">Wedding (Pernikahan)</option>
                      <option value="birthday">Birthday (Ulang Tahun)</option>
                      <option value="khitan">Walimatul Khitan</option>
                      <option value="aqiqah">Tasyakuran Aqiqah</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-jakarta mb-1.5 block text-xs font-semibold text-[#4E5450]">
                    Pilih Tema Visual ({THEME_LIST.length} Pilihan)
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {THEME_LIST.map((t) => {
                      const selected = draft.themeId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setDraft({ ...weddingCopy(draft, t.id), themeId: t.id })}
                          className={`font-jakarta flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                            selected
                              ? 'border-[#1E2421] bg-[#1E2421] font-semibold text-[#F6EFE2]'
                              : 'border-[#DED6C7] bg-white text-[#1E2421] hover:border-[#C9A96E]'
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

                {/* Payment Status & 3 Add-ons Controls inside Admin Modal */}
                <div className="space-y-3 rounded-lg border border-[#DFD7C8] bg-white p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-jakarta text-xs font-bold text-[#1E2421]">
                      Status Pembayaran (Membuka Portal Generator Tamu &amp; RSVP Klien):
                    </span>
                    <select
                      value={draft.paymentStatus || 'Menunggu Pembayaran'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          paymentStatus: e.target.value as InvitationData['paymentStatus'],
                        })
                      }
                      className="font-jakarta rounded-lg border border-[#DED6C7] bg-[#FAF8F4] px-3 py-1.5 text-xs font-bold text-[#1E2421]"
                    >
                      <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
                      <option value="Lunas">Lunas (Aktifkan Portal Klien)</option>
                      <option value="Selesai">Selesai</option>
                    </select>
                  </div>

                  <div className="space-y-2 border-t border-[#EFE9DD] pt-2.5">
                    <p className="font-jakarta text-[11px] font-bold uppercase tracking-wider text-[#8E6F3A]">
                      Opsi Tambahan — Aktifkan Link Khusus Pengantin (Terpisah dari Undangan):
                    </p>
                    <label className="font-jakarta flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1E2421]">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.enableVirtualPhotobooth)}
                        onChange={(e) =>
                          setDraft({ ...draft, enableVirtualPhotobooth: e.target.checked })
                        }
                        className="accent-[#1E2421]"
                      />
                      <Camera className="h-3.5 w-3.5 text-[#9A7B48]" />
                      + Virtual Photobooth (50k)
                    </label>

                    <div className="space-y-1.5">
                      <label className="font-jakarta flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1E2421]">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.enableGuestDrive)}
                          onChange={(e) =>
                            setDraft({ ...draft, enableGuestDrive: e.target.checked })
                          }
                          className="accent-[#1E2421]"
                        />
                        <FolderUp className="h-3.5 w-3.5 text-[#9A7B48]" />
                        + Galeri Drive Foto dari HP Tamu (50k)
                      </label>
                      {draft.enableGuestDrive && (
                        <input
                          type="url"
                          placeholder="Tempel link folder Google Drive upload tamu (https://drive.google.com/...)"
                          value={draft.guestDriveUrl || ''}
                          onChange={(e) => setDraft({ ...draft, guestDriveUrl: e.target.value })}
                          className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-1.5 text-xs"
                        />
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-jakarta flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1E2421]">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.enableVideoLoveStory)}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              enableVideoLoveStory: e.target.checked,
                              videoLoveStoryUrl:
                                e.target.checked && !draft.videoLoveStoryUrl
                                  ? SAMPLE_VIDEO_LOVESTORY_URL
                                  : draft.videoLoveStoryUrl,
                            })
                          }
                          className="accent-[#1E2421]"
                        />
                        <Film className="h-3.5 w-3.5 text-[#9A7B48]" />
                        + Video Love Story (35k)
                      </label>
                      {draft.enableVideoLoveStory && (
                        <input
                          type="url"
                          placeholder="Tempel link video Google Drive / YouTube..."
                          value={draft.videoLoveStoryUrl || ''}
                          onChange={(e) =>
                            setDraft({ ...draft, videoLoveStoryUrl: e.target.value })
                          }
                          className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-1.5 text-xs"
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                      Teks Atas Cover
                    </label>
                    <input
                      type="text"
                      value={draft.coverSubtitleTop || ''}
                      onChange={(e) => setDraft({ ...draft, coverSubtitleTop: e.target.value })}
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                      Tanggal Tampil (Teks)
                    </label>
                    <input
                      type="text"
                      value={draft.eventDateDisplay || ''}
                      onChange={(e) => setDraft({ ...draft, eventDateDisplay: e.target.value })}
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                      Target Countdown (Tanggal &amp; Jam)
                    </label>
                    <input
                      type="datetime-local"
                      value={(draft.eventIsoDate || '2027-06-19T10:00').slice(0, 16)}
                      onChange={(e) =>
                        setDraft({ ...draft, eventIsoDate: `${e.target.value}:00+07:00` })
                      }
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Profiles */}
              <div className="space-y-4 rounded-xl border border-[#E5DDD0] bg-[#FAF8F4] p-4">
                <h3 className="font-jakarta flex items-center gap-2 text-sm font-bold text-[#1E2421]">
                  <Users className="h-4 w-4 text-[#B08D57]" />
                  2. Profil Mempelai / Yang Berbahagia
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2.5 rounded-lg border border-[#E5DDD0] bg-white p-3.5">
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
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Putri dari Keluarga"
                      value={draft.person1?.roleLabel || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          person1: { ...draft.person1!, roleLabel: e.target.value },
                        })
                      }
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-2 text-sm"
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
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] p-2.5 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Instagram (opsional, tanpa @)"
                      value={draft.person1?.instagram || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          person1: { ...draft.person1!, instagram: e.target.value },
                        })
                      }
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-2 text-sm"
                    />
                    <div className="flex items-center gap-2 pt-1">
                      <img
                        src={assetUrl(draft.person1?.photo || '/images/couple-kebaya-1.jpg')}
                        alt=""
                        className="h-12 w-12 rounded-full object-cover"
                      />
                      <label className="font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DED6C7] px-3 py-1.5 text-xs font-medium hover:bg-[#FAF8F4]">
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingField === 'p1' ? 'Mengunggah...' : 'Unggah Foto'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              void handleUploadAsset(f, 'p1', (url) =>
                                setDraft((p) => ({
                                  ...p,
                                  person1: { ...p.person1!, photo: url },
                                }))
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  {draft.person2 && (
                    <div className="space-y-2.5 rounded-lg border border-[#E5DDD0] bg-white p-3.5">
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
                        className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Putra dari Keluarga"
                        value={draft.person2.roleLabel || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            person2: { ...draft.person2!, roleLabel: e.target.value },
                          })
                        }
                        className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-2 text-sm"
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
                        className="font-jakarta w-full rounded-lg border border-[#DED6C7] p-2.5 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Instagram (opsional, tanpa @)"
                        value={draft.person2.instagram || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            person2: { ...draft.person2!, instagram: e.target.value },
                          })
                        }
                        className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-2 text-sm"
                      />
                      <div className="flex items-center gap-2 pt-1">
                        <img
                          src={assetUrl(draft.person2.photo || '/images/couple-kebaya-2.jpg')}
                          alt=""
                          className="h-12 w-12 rounded-full object-cover"
                        />
                        <label className="font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DED6C7] px-3 py-1.5 text-xs font-medium hover:bg-[#FAF8F4]">
                          <Upload className="h-3.5 w-3.5" />
                          {uploadingField === 'p2' ? 'Mengunggah...' : 'Unggah Foto'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                void handleUploadAsset(f, 'p2', (url) =>
                                  setDraft((p) => ({
                                    ...p,
                                    person2: { ...p.person2!, photo: url },
                                  }))
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Events */}
              <div className="space-y-3 rounded-xl border border-[#E5DDD0] bg-[#FAF8F4] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-jakarta text-sm font-bold text-[#1E2421]">
                    3. Jadwal &amp; Lokasi Acara
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        events: [
                          ...(prev.events || []),
                          {
                            title: 'Acara Tambahan',
                            date: prev.eventDateDisplay || '',
                            time: 'Pukul 13.00 WIB - Selesai',
                            venueName: 'NAMA TEMPAT',
                            address: 'Alamat lengkap',
                            mapsUrl: 'https://maps.google.com',
                          },
                        ],
                      }))
                    }
                    className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DED6C7] bg-white px-2.5 py-1 text-xs font-medium"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Sesi
                  </button>
                </div>

                {(draft.events || []).map((ev, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 rounded-lg border border-[#E5DDD0] bg-white p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-jakarta text-xs font-bold text-[#8E6F3A]">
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
                          className="cursor-pointer text-xs text-red-600 hover:underline"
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
                        onChange={(e) => updateEventItem(idx, 'title', e.target.value)}
                        className="font-jakarta rounded-lg border border-[#DED6C7] px-3 py-1.5 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Tanggal"
                        value={ev.date}
                        onChange={(e) => updateEventItem(idx, 'date', e.target.value)}
                        className="font-jakarta rounded-lg border border-[#DED6C7] px-3 py-1.5 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Jam (mis. Pukul 10.00 WIB - Selesai)"
                        value={ev.time}
                        onChange={(e) => updateEventItem(idx, 'time', e.target.value)}
                        className="font-jakarta rounded-lg border border-[#DED6C7] px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="Nama Tempat / Gedung"
                        value={ev.venueName}
                        onChange={(e) => updateEventItem(idx, 'venueName', e.target.value)}
                        className="font-jakarta rounded-lg border border-[#DED6C7] px-3 py-1.5 text-sm"
                      />
                      <input
                        type="url"
                        placeholder="Link Google Maps"
                        value={ev.mapsUrl}
                        onChange={(e) => updateEventItem(idx, 'mapsUrl', e.target.value)}
                        className="font-jakarta rounded-lg border border-[#DED6C7] px-3 py-1.5 text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Alamat Lengkap"
                      value={ev.address}
                      onChange={(e) => updateEventItem(idx, 'address', e.target.value)}
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] px-3 py-1.5 text-sm"
                    />
                  </div>
                ))}
              </div>

              {/* 4. Cover, Gallery & Music */}
              <div className="space-y-4 rounded-xl border border-[#E5DDD0] bg-[#FAF8F4] p-4">
                <h3 className="font-jakarta flex items-center gap-2 text-sm font-bold text-[#1E2421]">
                  <ImagePlus className="h-4 w-4 text-[#B08D57]" />
                  4. Foto Cover, Galeri &amp; Musik Latar
                </h3>

                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-jakarta text-xs font-semibold text-[#4E5450]">
                      Foto Galeri ({(draft.gallery || []).length} foto)
                    </span>
                    <label className="font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1E2421] px-3 py-1.5 text-xs font-medium text-[#F6EFE2] hover:bg-[#2F3934]">
                      <Upload className="h-3.5 w-3.5 text-[#D9BC84]" />
                      {uploadingField === 'gallery' ? 'Mengunggah...' : 'Unggah Foto ke Galeri'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            void handleUploadAsset(f, 'gallery', (url) =>
                              setDraft((p) => ({
                                ...p,
                                gallery: [...(p.gallery || []), url],
                                coverSlides:
                                  (p.coverSlides || []).length < 6
                                    ? [url, ...(p.coverSlides || [])]
                                    : p.coverSlides,
                              }))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {(draft.gallery || []).map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="group relative aspect-[3/4] overflow-hidden rounded-lg border border-[#DFD7C8] bg-neutral-100"
                      >
                        <img src={assetUrl(url)} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              gallery: (p.gallery || []).filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute right-1 top-1 cursor-pointer rounded-full bg-black/70 p-1 text-white opacity-0 transition group-hover:opacity-100"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <span className="font-jakarta text-[11px] text-[#7A7E7B]">Tambah cepat stok:</span>
                    {PRESET_STOCK_PHOTOS.slice(0, 6).map((st) => (
                      <button
                        key={st.url}
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            coverSlides: [st.url, ...(p.coverSlides || []).slice(0, 4)],
                            gallery: [...(p.gallery || []), st.url],
                          }))
                        }
                        className="font-jakarta cursor-pointer rounded bg-white px-2 py-0.5 text-[11px] text-[#4E5450] ring-1 ring-[#DED6C7] hover:bg-[#FAF6EE]"
                      >
                        + {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Music */}
                <div className="grid grid-cols-1 gap-3 border-t border-[#E5DDD0] pt-3 sm:grid-cols-2">
                  <div>
                    <label className="font-jakarta mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#4E5450]">
                      <Music className="h-3.5 w-3.5" />
                      Instrumen Bawaan (Offline Ready)
                    </label>
                    <select
                      value={draft.musicPreset || 'romantic-piano'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          musicPreset: e.target.value as InvitationData['musicPreset'],
                        })
                      }
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-sm"
                    >
                      <option value="romantic-piano">Nadhif Basalamah — Penjaga Hati (Wedding)</option>
                      <option value="soft-serenade">Soft Serenade (Islami/Hangat)</option>
                      <option value="music-box">Music Box (Birthday/Sweet)</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                      Atau Unggah / URL MP3 Kustom (Opsional)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="/uploads/lagu.mp3 atau https://..."
                        value={draft.musicUrl || ''}
                        onChange={(e) => setDraft({ ...draft, musicUrl: e.target.value })}
                        className="font-jakarta flex-1 rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-xs"
                      />
                      <label className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DED6C7] bg-white px-2.5 py-2 text-xs font-medium hover:bg-[#FAF8F4]">
                        <Upload className="h-3.5 w-3.5" />
                        MP3
                        <input
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              void handleUploadAsset(f, 'music', (url) =>
                                setDraft((p) => ({ ...p, musicUrl: url }))
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. Optional Client Digital Gift + Love Story (Platinum) + Quote */}
              <div className="space-y-4 rounded-xl border border-[#E5DDD0] bg-[#FAF8F4] p-4">
                {/* Love Story Editor (Platinum Feature) */}
                <div className="space-y-2.5 border-b border-[#E5DDD0] pb-4">
                  <div className="flex items-center justify-between">
                    <label className="font-jakarta flex cursor-pointer items-center gap-2 text-sm font-bold text-[#1E2421]">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.enableLoveStory)}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            enableLoveStory: e.target.checked,
                            loveStory:
                              e.target.checked && (!draft.loveStory || draft.loveStory.length === 0)
                                ? DEFAULT_LOVE_STORY
                                : draft.loveStory,
                          })
                        }
                        className="h-4 w-4 rounded accent-[#1E2421]"
                      />
                      Aktifkan Kisah Cinta / Love Story (Paket Platinum)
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
                        className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DED6C7] bg-white px-2.5 py-1 text-xs font-medium"
                      >
                        <Plus className="h-3 w-3" /> Momen
                      </button>
                    )}
                  </div>

                  {draft.enableLoveStory &&
                    (draft.loveStory || []).map((st, idx) => (
                      <div
                        key={idx}
                        className="space-y-2 rounded-lg border border-[#E5DDD0] bg-white p-3"
                      >
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Tahun"
                            value={st.year}
                            onChange={(e) => updateLoveStoryItem(idx, 'year', e.target.value)}
                            className="font-jakarta w-24 rounded-lg border border-[#DED6C7] px-2.5 py-1.5 text-xs font-semibold"
                          />
                          <input
                            type="text"
                            placeholder="Judul Momen"
                            value={st.title}
                            onChange={(e) => updateLoveStoryItem(idx, 'title', e.target.value)}
                            className="font-jakarta flex-1 rounded-lg border border-[#DED6C7] px-2.5 py-1.5 text-xs font-semibold"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                loveStory: (p.loveStory || []).filter((_, i) => i !== idx),
                              }))
                            }
                            className="cursor-pointer rounded px-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Cerita singkat..."
                          value={st.story}
                          onChange={(e) => updateLoveStoryItem(idx, 'story', e.target.value)}
                          className="font-jakarta w-full rounded-lg border border-[#DED6C7] p-2 text-xs"
                        />
                      </div>
                    ))}
                </div>

                <div className="flex items-center justify-between">
                  <label className="font-jakarta flex cursor-pointer items-center gap-2 text-sm font-bold text-[#1E2421]">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.enableGift)}
                      onChange={(e) => setDraft({ ...draft, enableGift: e.target.checked })}
                      className="h-4 w-4 rounded accent-[#1E2421]"
                    />
                    Aktifkan Amplop Digital / Wedding Gift Klien
                  </label>
                  {draft.enableGift && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          gifts: [
                            ...(p.gifts || []),
                            { bank: 'Bank BCA', accountNumber: '', accountHolder: '' },
                          ],
                        }))
                      }
                      className="font-jakarta inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DED6C7] bg-white px-2.5 py-1 text-xs font-medium"
                    >
                      <Plus className="h-3 w-3" /> Rekening
                    </button>
                  )}
                </div>

                {draft.enableGift &&
                  (draft.gifts || []).map((g, idx) => (
                    <div key={idx} className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Bank / E-Wallet"
                        value={g.bank}
                        onChange={(e) => updateGiftItem(idx, 'bank', e.target.value)}
                        className="font-jakarta rounded-lg border border-[#DED6C7] bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="No. Rekening"
                        value={g.accountNumber}
                        onChange={(e) => updateGiftItem(idx, 'accountNumber', e.target.value)}
                        className="font-jakarta rounded-lg border border-[#DED6C7] bg-white px-3 py-1.5 text-xs"
                      />
                      <div className="flex gap-1">
                        <input
                          type="text"
                          placeholder="Atas Nama"
                          value={g.accountHolder}
                          onChange={(e) => updateGiftItem(idx, 'accountHolder', e.target.value)}
                          className="font-jakarta flex-1 rounded-lg border border-[#DED6C7] bg-white px-3 py-1.5 text-xs"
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

                <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                      Ayat / Kutipan Doa
                    </label>
                    <textarea
                      rows={2}
                      value={draft.verseText || ''}
                      onChange={(e) => setDraft({ ...draft, verseText: e.target.value })}
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-jakarta mb-1 block text-xs font-semibold text-[#4E5450]">
                      Sumber Ayat / Kutipan
                    </label>
                    <input
                      type="text"
                      value={draft.verseRef || ''}
                      onChange={(e) => setDraft({ ...draft, verseRef: e.target.value })}
                      className="font-jakarta w-full rounded-lg border border-[#DED6C7] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#EFE9DD] pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="font-jakarta cursor-pointer rounded-xl border border-[#DFD7C8] px-4 py-2.5 text-sm font-medium text-[#5C625E] hover:bg-[#FAF8F4]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingDraft}
                  className="font-jakarta inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#1E2421] px-6 py-2.5 text-sm font-semibold text-[#F6EFE2] shadow hover:bg-[#2F3934] disabled:opacity-50"
                >
                  <Save className="h-4 w-4 text-[#D9BC84]" />
                  {savingDraft ? 'Menyimpan...' : 'Simpan Undangan Klien'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
