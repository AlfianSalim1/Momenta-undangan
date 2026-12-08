import type { OrderRecord } from '../types';
import { IS_STATIC_MODE } from './assets';

export const SAMPLE_VIDEO_LOVESTORY_URL =
  'https://drive.google.com/file/d/1WuxLdm6Cz6FO6UTRBcQDjAd_A8csVzCx/view?usp=drivesdk';

export const DEFAULT_TUTORIAL_YOUTUBE_URL =
  'https://youtube.com/shorts/X-0VAbE44tI?feature=share';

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
