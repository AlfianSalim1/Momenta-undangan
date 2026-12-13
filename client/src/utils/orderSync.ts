import type { InvitationData, OrderRecord } from '../types';
import { IS_STATIC_MODE } from './assets';

export const DEFAULT_ADMIN_WA = '6285708561320';
export const DEFAULT_ADMIN_WA_DISPLAY = '+62 857-0856-1320';

export const VIDEO_EXPLAIN_GALERI_URL =
  'https://drive.google.com/file/d/10SnoXkpNCg2B9bt5mbpiiH5TV9SYf2hR/view?usp=drivesdk';

export const VIDEO_EXPLAIN_PHOTOBOOTH_URL =
  'https://drive.google.com/file/d/1Ae9kHgU0_Wk1zLYyvHNiVcma4baEi7cJ/view?usp=drivesdk';

export const SAMPLE_VIDEO_LOVESTORY_URL =
  'https://drive.google.com/file/d/1WuxLdm6Cz6FO6UTRBcQDjAd_A8csVzCx/view?usp=drivesdk';

export const DEFAULT_TUTORIAL_VIDEO_URL =
  'https://drive.google.com/file/d/1lhkm-iZ0K9Ln0ZjzLLAHEdRIytExQPVe/view?usp=drivesdk';

export const DEFAULT_TUTORIAL_YOUTUBE_URL = DEFAULT_TUTORIAL_VIDEO_URL;

export function resolveTutorialVideoUrl(raw?: string | null): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed || trimmed.includes('X-0VAbE44tI')) {
    return DEFAULT_TUTORIAL_VIDEO_URL;
  }
  return trimmed;
}

export function getAddonExplanationVideoUrl(addonId: string, customSampleUrl?: string): string {
  if (addonId === 'virtual-photobooth') return VIDEO_EXPLAIN_PHOTOBOOTH_URL;
  if (addonId === 'guest-drive') return VIDEO_EXPLAIN_GALERI_URL;
  return customSampleUrl || SAMPLE_VIDEO_LOVESTORY_URL;
}

export function getAddonExampleRoute(addonId: string): string {
  if (addonId === 'virtual-photobooth') return '/photobooth-contoh';
  if (addonId === 'guest-drive') return '/galeri-contoh';
  return '/video-lovestory/?id=nadia-rafi';
}

export function resolveAdminWaNumber(raw?: string | null): string {
  const cleaned = String(raw || '').replace(/[^0-9]/g, '');
  if (!cleaned || cleaned === '6281234567890' || cleaned === '62882005581746') {
    return DEFAULT_ADMIN_WA;
  }
  return cleaned;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

/**
 * Converts Google Drive / YouTube share URLs into responsive iframe embed URLs.
 */
export function toEmbedVideoUrl(rawUrl?: string | null): { type: 'iframe' | 'video' | 'none'; src: string } {
  const url = String(rawUrl || '').trim();
  if (!url) return { type: 'none', src: '' };

  // Google Drive: /file/d/<ID>/view or ?id=<ID>
  const gdriveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (gdriveFileMatch) {
    return {
      type: 'iframe',
      src: `https://drive.google.com/file/d/${gdriveFileMatch[1]}/preview`,
    };
  }
  const gdriveOpenMatch = url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  if (gdriveOpenMatch) {
    return {
      type: 'iframe',
      src: `https://drive.google.com/file/d/${gdriveOpenMatch[1]}/preview`,
    };
  }

  // YouTube
  const ytWatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{6,})/);
  if (ytWatch) {
    return {
      type: 'iframe',
      src: `https://www.youtube.com/embed/${ytWatch[1]}`,
    };
  }

  // Direct MP4 / WebM
  if (/\.(mp4|webm|mov)(\?.*)?$/i.test(url)) {
    return { type: 'video', src: url };
  }

  return { type: 'iframe', src: url };
}

/**
 * Deterministic verification token issued ONLY when Admin confirms an order as LUNAS.
 * Enables cross-device client portal access (Generator Link Tamu & Rekap RSVP) even on GitHub Pages.
 */
export function generateClientLunasToken(slug: string): string {
  const input = `MOMENTA-LUNAS-054163598::${slug.toLowerCase().trim()}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `MNT${(h1 >>> 0).toString(36).toUpperCase()}${(h2 >>> 0).toString(36).toUpperCase()}`;
}

export function isValidClientLunasToken(slug: string, token?: string | null): boolean {
  if (!token) return false;
  return token.trim().toUpperCase() === generateClientLunasToken(slug);
}

export function buildClientPortalUrl(
  slug: string,
  portal: 'tamu' | 'rsvp',
  includeLunasToken = true
): string {
  const origin = window.location.origin;
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const routeSegment = portal === 'tamu' ? 'kirim-undangan' : 'rsvp';
  const params = new URLSearchParams();
  params.set('id', slug);
  if (includeLunasToken) {
    params.set('akses', generateClientLunasToken(slug));
  }
  const qs = `?${params.toString()}`;
  if (IS_STATIC_MODE) {
    return `${origin}${cleanBase}#/${routeSegment}/${qs}`;
  }
  return `${origin}${cleanBase}${routeSegment}/${qs}`;
}

export type AddonPortalMode = 'photobooth' | 'galeri' | 'video';

/**
 * Generates a dedicated standalone couple-only link for paid Add-ons
 * (Virtual Photobooth, Galeri Drive Foto Tamu, Video Love Story) — separate from the main invitation.
 */
export function buildAddonPortalUrl(
  slug: string,
  mode: AddonPortalMode,
  includeLunasToken = true
): string {
  const origin = window.location.origin;
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const routeMap: Record<AddonPortalMode, string> = {
    photobooth: 'photobooth',
    galeri: 'galeri-tamu',
    video: 'video-lovestory',
  };
  const params = new URLSearchParams();
  params.set('id', slug);
  if (includeLunasToken) {
    params.set('akses', generateClientLunasToken(slug));
  }
  const qs = `?${params.toString()}`;
  if (IS_STATIC_MODE) {
    return `${origin}${cleanBase}#/${routeMap[mode]}/${qs}`;
  }
  return `${origin}${cleanBase}${routeMap[mode]}/${qs}`;
}

/**
 * Generates the dedicated WhatsApp message to Admin Momenta (+62 857-0856-1320)
 * specifically for ordering/activating Virtual Photobooth & Add-on Link Khusus Pengantin.
 */
export function buildAddonSpecialWaUrl(options: {
  addonName: string;
  addonPrice?: number;
  coupleTitle?: string;
  slug?: string;
  orderCode?: string;
  adminWa?: string | null;
}): string {
  // Always route dedicated Virtual Photobooth & Add-on special messages to +62 857-0856-1320
  const targetWa = DEFAULT_ADMIN_WA;
  const lines = [
    `Halo Admin Momenta Photobooth 👋😊`,
    ``,
    `Saya ingin memesan / mengaktifkan *Link Khusus Pengantin* untuk fitur Add-on berikut:`,
    `✨ *${options.addonName}*${
      typeof options.addonPrice === 'number' ? ` (${formatRupiah(options.addonPrice)})` : ''
    }`,
    options.orderCode ? `🧾 Kode Pesanan: *${options.orderCode}*` : null,
    options.coupleTitle ? `💍 Nama Pengantin / Acara: *${options.coupleTitle}*` : null,
    options.slug ? `🔗 Slug Undangan: /u/${options.slug}` : null,
    ``,
    `Mohon dibantu proses aktivasi & pembuatan link khusus pengantinnya ya kak. Terima kasih! 🙏`,
  ]
    .filter((l) => l !== null)
    .join('\n');

  return `https://wa.me/${targetWa}?text=${encodeURIComponent(lines)}`;
}

export function encodeOrderSyncPayload(order: OrderRecord): string {
  try {
    const compact = {
      orderCode: order.orderCode,
      customerName: order.customerName,
      customerWhatsapp: order.customerWhatsapp,
      themeId: order.themeId,
      themeName: order.themeName,
      basePrice: order.basePrice,
      selectedAddonIds: order.selectedAddonIds,
      selectedAddonNames: order.selectedAddonNames,
      totalPrice: order.totalPrice,
      selectedBank: order.selectedBank,
      notes: order.notes,
      invitationDraft: order.invitationDraft,
    };
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeOrderSyncPayload(encoded: string): Partial<OrderRecord> | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as Partial<OrderRecord>;
  } catch {
    return null;
  }
}

export function buildAdminImportUrl(order: OrderRecord): string {
  const origin = window.location.origin;
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const token = encodeOrderSyncPayload(order);
  if (!token) {
    return IS_STATIC_MODE ? `${origin}${cleanBase}#/admin` : `${origin}${cleanBase}admin`;
  }
  return IS_STATIC_MODE
    ? `${origin}${cleanBase}#/admin?importOrder=${encodeURIComponent(token)}`
    : `${origin}${cleanBase}admin?importOrder=${encodeURIComponent(token)}`;
}

export function buildOrderPageUrl(themeId?: string): string {
  return themeId ? `/pesan/${themeId}` : '/pesan';
}

/**
 * Safely extracts a query parameter from React Router searchParams, window.location.search,
 * OR the query portion inside window.location.hash (e.g. #/kirim-undangan/?id=abc&akses=XYZ).
 */
export function extractQueryParam(searchParams: URLSearchParams, key: string): string {
  const fromRouter = searchParams.get(key)?.trim();
  if (fromRouter) return fromRouter;

  const fromSearch = new URLSearchParams(window.location.search).get(key)?.trim();
  if (fromSearch) return fromSearch;

  const hash = window.location.hash || '';
  const qIndex = hash.indexOf('?');
  if (qIndex !== -1) {
    const fromHash = new URLSearchParams(hash.slice(qIndex + 1)).get(key)?.trim();
    if (fromHash) return fromHash;
  }
  return '';
}

export function formatSlugToTitle(slug: string): string {
  const cleaned = String(slug || '').trim().replace(/^\/+|\/+$/g, '');
  if (!cleaned) return 'Undangan Klien';
  const parts = cleaned
    .split('-')
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1));
  if (parts.length === 2) {
    return `${parts[0]} & ${parts[1]}`;
  }
  return parts.join(' ');
}

/**
 * Builds a minimal Lunas fallback InvitationData when a client opens a valid
 * Admin-signed Lunas portal link (?id=<slug>&akses=<token>) on another device
 * where the invitation is not yet cached in that browser's localStorage.
 */
export function createFallbackPortalInvitation(
  slug: string,
  customTitle?: string
): InvitationData {
  const now = new Date().toISOString();
  const title = customTitle?.trim() || formatSlugToTitle(slug);
  return {
    id: `portal-${slug}`,
    slug,
    themeId: 'sage-classic',
    eventType: 'wedding',
    isDemo: false,
    paymentStatus: 'Lunas',
    coverSubtitleTop: 'The Wedding Of',
    coverSubtitleTagline: 'We invited you to celebrate our wedding',
    coupleTitle: title,
    eventDateDisplay: '',
    eventIsoDate: now,
    introHeading: 'Kedua Mempelai',
    introQuote: '',
    person1: {
      name: title,
      roleLabel: '',
      parents: '',
      instagram: '',
      photo: '/images/couple-kebaya-1.jpg',
    },
    person2: null,
    eventIntroText: '',
    events: [],
    coverSlides: ['/images/couple-floral-cover.jpg'],
    gallery: [],
    verseText: '',
    verseRef: '',
    closingBody: '',
    closingSignOff: '',
    musicUrl: '',
    musicPreset: 'romantic-piano',
    enableGift: false,
    gifts: [],
    createdAt: now,
    updatedAt: now,
  };
}
