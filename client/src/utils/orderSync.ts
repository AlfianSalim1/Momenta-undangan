import type { OrderRecord } from '../types';
import { IS_STATIC_MODE } from './assets';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

/**
 * Encodes an order payload into a URL-safe Base64 string so orders submitted on
 * GitHub Pages from a client's phone can auto-sync straight into Admin Studio's
 * "Buat Undangan Klien Baru" form with 1 tap from WhatsApp.
 */
export function encodeOrderSyncPayload(order: OrderRecord): string {
  try {
    const compact = {
      orderCode: order.orderCode,
      customerName: order.customerName,
      customerWhatsapp: order.customerWhatsapp,
      themeId: order.themeId,
      themeName: order.themeName,
      packageId: order.packageId,
      packageName: order.packageName,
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

export function buildOrderPageUrl(themeId?: string, packageId?: string): string {
  const params = new URLSearchParams();
  if (packageId) params.set('paket', packageId);
  const query = params.toString() ? `?${params.toString()}` : '';
  return themeId ? `/pesan/${themeId}${query}` : `/pesan${query}`;
}
