import type { BrandSettings, CatalogItem, InvitationData, OrderRecord, RsvpEntry } from '../types';
import { createSeedStore, slugifyClient } from '../data/staticStore';

const SUPABASE_URL = String(import.meta.env.VITE_SUPABASE_URL || '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/rest\/v1$/i, '')
  .replace(/\/+$/, '');
const SUPABASE_ANON_KEY = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const IS_CLOUD_SYNC_ENABLED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

function makeId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Compresses an uploaded image file via offscreen canvas (max 960px, JPEG 0.74)
 * so photos stay lightweight (~60-100KB) for both localStorage and Cloud JSON storage.
 */
export async function compressFileToDataUrl(file: File): Promise<{
  url: string;
  originalName: string;
  size: number;
}> {
  if (file.type.startsWith('audio/')) {
    if (file.size > 1_200_000) {
      throw new Error(
        'File audio terlalu besar untuk penyimpanan browser (maks 1,2 MB). Gunakan link URL MP3 online atau pilih musik preset bawaan.'
      );
    }
    const url = await readRawDataUrl(file);
    return { url, originalName: file.name, size: file.size };
  }

  if (!file.type.startsWith('image/')) {
    const url = await readRawDataUrl(file);
    return { url, originalName: file.name, size: file.size };
  }

  const rawUrl = await readRawDataUrl(file);
  try {
    const img = await loadImage(rawUrl);
    const maxDim = 960;
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;
    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { url: rawUrl, originalName: file.name, size: file.size };
    ctx.drawImage(img, 0, 0, width, height);
    const compressed = canvas.toDataURL('image/jpeg', 0.74);
    const finalUrl = compressed.length < rawUrl.length ? compressed : rawUrl;
    return {
      url: finalUrl,
      originalName: file.name,
      size: Math.round((finalUrl.length * 3) / 4),
    };
  } catch {
    return { url: rawUrl, originalName: file.name, size: file.size };
  }
}

function readRawDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memproses gambar'));
    img.src = src;
  });
}

export async function sbFetch<T>(
  path: string,
  options?: RequestInit & { prefer?: string }
): Promise<T> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };
  // Legacy JWT anon keys (eyJ...) support Authorization Bearer; newer sb_publishable_ keys must only use apikey.
  if (SUPABASE_ANON_KEY.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  if (options?.prefer) {
    headers.Prefer = options.prefer;
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      ...headers,
      ...(options?.headers as Record<string, string> | undefined),
    },
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Cloud Database error (${res.status}): ${txt.slice(0, 180)}`);
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

interface CloudSettingsRow {
  id: string;
  data: {
    settings: BrandSettings;
    catalog: Omit<CatalogItem, 'preview'>[];
  };
}

interface CloudInvitationRow {
  slug: string;
  data: InvitationData;
  updated_at?: string;
}

interface CloudOrderRow {
  id: string;
  data: OrderRecord;
  created_at?: string;
}

interface CloudRsvpRow {
  id: string;
  invitation_slug: string;
  name: string;
  attendance: 'Hadir' | 'Tidak Hadir';
  message: string;
  created_at: string;
}

let seededPromise: Promise<void> | null = null;

async function ensureCloudSeeded(): Promise<void> {
  if (!IS_CLOUD_SYNC_ENABLED) return;
  if (seededPromise) return seededPromise;

  seededPromise = (async () => {
    const rows = await sbFetch<CloudSettingsRow[]>('momenta_settings?id=eq.main&select=id');
    if (rows && rows.length > 0) return;

    const seed = createSeedStore();
    await sbFetch('momenta_settings', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates',
      body: JSON.stringify([
        {
          id: 'main',
          data: { settings: seed.settings, catalog: seed.catalog },
          updated_at: new Date().toISOString(),
        },
      ]),
    });

    const existingInvs = await sbFetch<{ slug: string }[]>(
      'momenta_invitations?select=slug&limit=1'
    );
    if (!existingInvs || existingInvs.length === 0) {
      await sbFetch('momenta_invitations', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates',
        body: JSON.stringify(
          seed.invitations.map((inv) => ({
            slug: inv.slug,
            data: inv,
            updated_at: inv.updatedAt || new Date().toISOString(),
          }))
        ),
      });
    }

    const existingRsvps = await sbFetch<{ id: string }[]>('momenta_rsvps?select=id&limit=1');
    if (!existingRsvps || existingRsvps.length === 0) {
      await sbFetch('momenta_rsvps', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates',
        body: JSON.stringify(
          seed.rsvps.map((r) => ({
            id: r.id,
            invitation_slug: r.invitationSlug,
            name: r.name,
            attendance: r.attendance,
            message: r.message,
            created_at: r.createdAt,
          }))
        ),
      });
    }
  })().catch((err) => {
    seededPromise = null;
    throw err;
  });

  return seededPromise;
}

async function getCloudConfig(): Promise<{
  settings: BrandSettings;
  catalog: Omit<CatalogItem, 'preview'>[];
}> {
  await ensureCloudSeeded();
  const rows = await sbFetch<CloudSettingsRow[]>('momenta_settings?id=eq.main&select=id,data');
  const seed = createSeedStore();
  if (!rows?.[0]?.data) {
    return { settings: seed.settings, catalog: seed.catalog };
  }
  const mergedSettings: BrandSettings = {
    ...seed.settings,
    ...(rows[0].data.settings || {}),
  };
  if (
    !mergedSettings.whatsappNumber ||
    mergedSettings.whatsappNumber === '6281234567890' ||
    mergedSettings.whatsappNumber === '62882005581746'
  ) {
    mergedSettings.whatsappNumber = '6285708561320';
  }
  if (
    !mergedSettings.guestTutorialVideoUrl ||
    mergedSettings.guestTutorialVideoUrl.includes('X-0VAbE44tI')
  ) {
    mergedSettings.guestTutorialVideoUrl =
      'https://drive.google.com/file/d/1lhkm-iZ0K9Ln0ZjzLLAHEdRIytExQPVe/view?usp=drivesdk';
  }
  if (Array.isArray(mergedSettings.addons) && mergedSettings.addons.length > 0) {
    mergedSettings.addons = mergedSettings.addons.map((a) => {
      const def = seed.settings.addons.find((d) => d.id === a.id);
      if (def && a.description?.includes('di dalam undangan')) {
        return { ...a, description: def.description };
      }
      return a;
    });
  }
  return {
    settings: mergedSettings,
    catalog: rows[0].data.catalog?.length ? rows[0].data.catalog : seed.catalog,
  };
}

function mapRsvpRow(r: CloudRsvpRow): RsvpEntry {
  return {
    id: r.id,
    invitationSlug: r.invitation_slug,
    name: r.name,
    attendance: r.attendance === 'Tidak Hadir' ? 'Tidak Hadir' : 'Hadir',
    message: r.message || '',
    createdAt: r.created_at,
  };
}

export const cloudApi = {
  getCatalog: async () => {
    await ensureCloudSeeded();
    const [{ settings, catalog }, invRows] = await Promise.all([
      getCloudConfig(),
      sbFetch<CloudInvitationRow[]>('momenta_invitations?select=slug,data'),
    ]);
    const invMap = new Map(invRows.map((r) => [r.slug, r.data]));
    const items: CatalogItem[] = [...catalog]
      .sort((a, b) => a.order - b.order)
      .map((item) => {
        const inv = invMap.get(item.demoSlug);
        return {
          ...item,
          preview: inv
            ? {
                coupleTitle: inv.coupleTitle,
                coverSubtitleTop: inv.coverSubtitleTop,
                coverSubtitleTagline: inv.coverSubtitleTagline,
                eventDateDisplay: inv.eventDateDisplay,
                coverImage: inv.coverSlides?.[0] || '/images/couple-floral-cover.jpg',
                eventType: inv.eventType,
              }
            : null,
        };
      });
    return { settings, items };
  },

  updateCatalogItem: async (id: string, payload: Partial<CatalogItem>) => {
    const config = await getCloudConfig();
    const idx = config.catalog.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Item katalog tidak ditemukan');
    config.catalog[idx] = { ...config.catalog[idx], ...payload };
    await sbFetch('momenta_settings?id=eq.main', {
      method: 'PATCH',
      body: JSON.stringify({ data: config, updated_at: new Date().toISOString() }),
    });
    return { ...config.catalog[idx], preview: null } as CatalogItem;
  },

  getSettings: async () => (await getCloudConfig()).settings,

  updateSettings: async (payload: Partial<BrandSettings>) => {
    const config = await getCloudConfig();
    config.settings = { ...config.settings, ...payload };
    await sbFetch('momenta_settings?id=eq.main', {
      method: 'PATCH',
      body: JSON.stringify({ data: config, updated_at: new Date().toISOString() }),
    });
    return config.settings;
  },

  getInvitations: async () => {
    await ensureCloudSeeded();
    const [invRows, rsvpRows] = await Promise.all([
      sbFetch<CloudInvitationRow[]>(
        'momenta_invitations?select=slug,data,updated_at&order=updated_at.desc'
      ),
      sbFetch<{ invitation_slug: string; attendance: string }[]>(
        'momenta_rsvps?select=invitation_slug,attendance'
      ),
    ]);
    const counts: Record<string, { total: number; hadir: number; tidakHadir: number }> = {};
    for (const r of rsvpRows) {
      if (!counts[r.invitation_slug]) {
        counts[r.invitation_slug] = { total: 0, hadir: 0, tidakHadir: 0 };
      }
      counts[r.invitation_slug].total += 1;
      if (r.attendance === 'Hadir') counts[r.invitation_slug].hadir += 1;
      else counts[r.invitation_slug].tidakHadir += 1;
    }
    return invRows.map((row) => ({
      ...row.data,
      rsvpStats: counts[row.slug] || { total: 0, hadir: 0, tidakHadir: 0 },
    }));
  },

  getInvitation: async (slug: string) => {
    await ensureCloudSeeded();
    const [invRows, rsvpRows, config] = await Promise.all([
      sbFetch<CloudInvitationRow[]>(
        `momenta_invitations?slug=eq.${encodeURIComponent(slug)}&select=slug,data`
      ),
      sbFetch<CloudRsvpRow[]>(
        `momenta_rsvps?invitation_slug=eq.${encodeURIComponent(slug)}&select=*&order=created_at.desc`
      ),
      getCloudConfig(),
    ]);
    if (!invRows?.[0]?.data) throw new Error('Undangan tidak ditemukan');
    return {
      invitation: invRows[0].data,
      rsvps: rsvpRows.map(mapRsvpRow),
      settings: config.settings,
    };
  },

  createInvitation: async (payload: Partial<InvitationData>) => {
    await ensureCloudSeeded();
    const cleanSlug = slugifyClient(payload.slug || payload.coupleTitle || `undangan-${Date.now()}`);
    if (!cleanSlug) throw new Error('Slug URL tidak valid');

    const existing = await sbFetch<{ slug: string }[]>(
      `momenta_invitations?slug=eq.${encodeURIComponent(cleanSlug)}&select=slug`
    );
    if (existing && existing.length > 0) {
      throw new Error(`Slug "${cleanSlug}" sudah digunakan.`);
    }

    const now = new Date().toISOString();
    const created: InvitationData = {
      id: makeId(),
      slug: cleanSlug,
      themeId: payload.themeId || 'sage-classic',
      eventType: payload.eventType || 'wedding',
      isDemo: Boolean(payload.isDemo),
      paymentStatus: payload.paymentStatus || 'Menunggu Pembayaran',
      coverSubtitleTop: payload.coverSubtitleTop || 'The Wedding Of',
      coverSubtitleTagline: payload.coverSubtitleTagline || 'We invited you to celebrate our wedding',
      coupleTitle: payload.coupleTitle || 'Mempelai Wanita & Pria',
      eventDateDisplay: payload.eventDateDisplay || 'Sabtu, 19 Juni 2027',
      eventIsoDate: payload.eventIsoDate || '2027-06-19T10:00:00+07:00',
      introHeading: payload.introHeading || 'Kedua Mempelai',
      introQuote: payload.introQuote || '"Setiap kisah memiliki awal."',
      person1: payload.person1 || {
        name: 'Mempelai Wanita',
        roleLabel: 'Putri dari Keluarga',
        parents: 'Bapak ...\n&\nIbu ...',
        instagram: '',
        photo: '/images/couple-kebaya-1.jpg',
      },
      person2: payload.person2 === undefined ? null : payload.person2,
      eventIntroText: payload.eventIntroText || '',
      events: payload.events || [],
      coverSlides: payload.coverSlides?.length
        ? payload.coverSlides
        : ['/images/couple-floral-cover.jpg'],
      gallery: payload.gallery?.length
        ? payload.gallery
        : ['/images/couple-kebaya-1.jpg', '/images/couple-kebaya-2.jpg'],
      verseText: payload.verseText || '',
      verseRef: payload.verseRef || '',
      closingBody: payload.closingBody || '',
      closingSignOff: payload.closingSignOff || '',
      musicUrl: payload.musicUrl || '',
      musicPreset: payload.musicPreset || 'romantic-piano',
      enableGift: Boolean(payload.enableGift),
      gifts: payload.gifts || [],
      enableLoveStory: Boolean(payload.enableLoveStory),
      loveStory: Array.isArray(payload.loveStory) ? payload.loveStory : [],
      enableVirtualPhotobooth: Boolean(payload.enableVirtualPhotobooth),
      enableGuestDrive: Boolean(payload.enableGuestDrive),
      guestDriveUrl: payload.guestDriveUrl || '',
      enableVideoLoveStory: Boolean(payload.enableVideoLoveStory),
      videoLoveStoryUrl: payload.videoLoveStoryUrl || '',
      createdAt: now,
      updatedAt: now,
    };

    await sbFetch('momenta_invitations', {
      method: 'POST',
      body: JSON.stringify([{ slug: cleanSlug, data: created, updated_at: now }]),
    });
    return created;
  },

  updateInvitation: async (slug: string, payload: Partial<InvitationData>) => {
    const existingRows = await sbFetch<CloudInvitationRow[]>(
      `momenta_invitations?slug=eq.${encodeURIComponent(slug)}&select=slug,data`
    );
    if (!existingRows?.[0]?.data) throw new Error('Undangan tidak ditemukan');
    const existing = existingRows[0].data;
    const nextSlug = payload.slug ? slugifyClient(payload.slug) : existing.slug;
    const now = new Date().toISOString();
    const updated: InvitationData = {
      ...existing,
      ...payload,
      id: existing.id,
      slug: nextSlug,
      updatedAt: now,
    };

    if (nextSlug !== existing.slug) {
      const clash = await sbFetch<{ slug: string }[]>(
        `momenta_invitations?slug=eq.${encodeURIComponent(nextSlug)}&select=slug`
      );
      if (clash && clash.length > 0) {
        throw new Error(`Slug "${nextSlug}" sudah digunakan.`);
      }
      await sbFetch('momenta_invitations', {
        method: 'POST',
        body: JSON.stringify([{ slug: nextSlug, data: updated, updated_at: now }]),
      });
      await sbFetch(`momenta_invitations?slug=eq.${encodeURIComponent(existing.slug)}`, {
        method: 'DELETE',
      });
      await sbFetch(`momenta_rsvps?invitation_slug=eq.${encodeURIComponent(existing.slug)}`, {
        method: 'PATCH',
        body: JSON.stringify({ invitation_slug: nextSlug }),
      });
    } else {
      await sbFetch(`momenta_invitations?slug=eq.${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        body: JSON.stringify({ data: updated, updated_at: now }),
      });
    }
    return updated;
  },

  duplicateInvitation: async (slug: string, payload?: { newSlug?: string; coupleTitle?: string }) => {
    const res = await cloudApi.getInvitation(slug);
    const src = res.invitation;
    const baseSlug = slugifyClient(payload?.newSlug || `${src.slug}-klien`);
    const existingAll = await sbFetch<{ slug: string }[]>('momenta_invitations?select=slug');
    const used = new Set(existingAll.map((r) => r.slug));
    let finalSlug = baseSlug;
    let n = 2;
    while (used.has(finalSlug)) finalSlug = `${baseSlug}-${n++}`;

    return cloudApi.createInvitation({
      ...JSON.parse(JSON.stringify(src)),
      slug: finalSlug,
      coupleTitle: payload?.coupleTitle || `${src.coupleTitle} (Baru)`,
      isDemo: false,
      paymentStatus: 'Menunggu Pembayaran',
    });
  },

  deleteInvitation: async (slug: string) => {
    await sbFetch(`momenta_invitations?slug=eq.${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
    await sbFetch(`momenta_rsvps?invitation_slug=eq.${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
    return { ok: true };
  },

  submitRsvp: async (
    slug: string,
    payload: { name: string; attendance: 'Hadir' | 'Tidak Hadir'; message: string }
  ) => {
    const entry: RsvpEntry = {
      id: makeId(),
      invitationSlug: slug,
      name: payload.name.trim().slice(0, 100),
      attendance: payload.attendance,
      message: payload.message.trim().slice(0, 500),
      createdAt: new Date().toISOString(),
    };
    await sbFetch('momenta_rsvps', {
      method: 'POST',
      body: JSON.stringify([
        {
          id: entry.id,
          invitation_slug: entry.invitationSlug,
          name: entry.name,
          attendance: entry.attendance,
          message: entry.message,
          created_at: entry.createdAt,
        },
      ]),
    });
    return entry;
  },

  getAllRsvps: async () => {
    await ensureCloudSeeded();
    const rows = await sbFetch<CloudRsvpRow[]>(
      'momenta_rsvps?select=*&order=created_at.desc'
    );
    return rows.map(mapRsvpRow);
  },

  deleteRsvp: async (id: string) => {
    await sbFetch(`momenta_rsvps?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
    return { ok: true };
  },

  uploadFile: compressFileToDataUrl,

  getOrders: async () => {
    await ensureCloudSeeded();
    const rows = await sbFetch<CloudOrderRow[]>(
      'momenta_orders?select=id,data,created_at&order=created_at.desc'
    );
    return rows.map((r) => r.data);
  },

  createOrder: async (payload: {
    customerName: string;
    customerWhatsapp: string;
    themeId: string;
    themeName: string;
    basePrice: number;
    selectedAddonIds: string[];
    selectedAddonNames: string[];
    totalPrice: number;
    selectedBank: string;
    notes: string;
    invitationDraft: Partial<InvitationData>;
  }) => {
    await ensureCloudSeeded();
    const draft = payload.invitationDraft || {};
    const coupleTitle = String(draft.coupleTitle || '').trim();
    if (!coupleTitle) throw new Error('Nama pasangan / judul acara wajib diisi');

    const existingAll = await sbFetch<{ slug: string }[]>('momenta_invitations?select=slug');
    const used = new Set(existingAll.map((r) => r.slug));
    let baseSlug = slugifyClient(draft.slug || coupleTitle || `klien-${Date.now()}`);
    if (!baseSlug) baseSlug = `klien-${Date.now()}`;
    let finalSlug = baseSlug;
    let n = 2;
    while (used.has(finalSlug)) finalSlug = `${baseSlug}-${n++}`;

    const newInv = await cloudApi.createInvitation({
      ...draft,
      slug: finalSlug,
      themeId: draft.themeId || payload.themeId || 'sage-classic',
      coupleTitle,
      isDemo: false,
      paymentStatus: 'Menunggu Pembayaran',
    });

    const now = new Date().toISOString();
    const order: OrderRecord = {
      id: makeId(),
      orderCode: `MNT-${String(Date.now()).slice(-6)}`,
      customerName: payload.customerName.trim() || coupleTitle,
      customerWhatsapp: payload.customerWhatsapp.trim(),
      themeId: newInv.themeId,
      themeName: payload.themeName,
      basePrice: payload.basePrice,
      selectedAddonIds: payload.selectedAddonIds,
      selectedAddonNames: payload.selectedAddonNames,
      totalPrice: payload.totalPrice,
      selectedBank: payload.selectedBank,
      notes: payload.notes.trim(),
      status: 'Menunggu Pembayaran',
      invitationSlug: newInv.slug,
      invitationDraft: newInv,
      createdAt: now,
    };

    await sbFetch('momenta_orders', {
      method: 'POST',
      body: JSON.stringify([{ id: order.id, data: order, created_at: now }]),
    });

    return { order, invitation: newInv };
  },

  updateOrder: async (id: string, payload: Partial<OrderRecord>) => {
    const rows = await sbFetch<CloudOrderRow[]>(
      `momenta_orders?id=eq.${encodeURIComponent(id)}&select=id,data`
    );
    if (!rows?.[0]?.data) throw new Error('Pesanan tidak ditemukan');
    const updated: OrderRecord = { ...rows[0].data, ...payload };
    await sbFetch(`momenta_orders?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ data: updated }),
    });
    if (payload.status && updated.invitationSlug) {
      try {
        await cloudApi.updateInvitation(updated.invitationSlug, {
          paymentStatus: payload.status,
        });
      } catch {
        if (updated.invitationDraft) {
          await cloudApi.createInvitation({
            ...updated.invitationDraft,
            slug: updated.invitationSlug,
            isDemo: false,
            paymentStatus: payload.status,
          });
        }
      }
    }
    return updated;
  },

  deleteOrder: async (id: string) => {
    await sbFetch(`momenta_orders?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
    return { ok: true };
  },
};
