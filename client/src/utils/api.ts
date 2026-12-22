import { weddingCopy } from '../data/weddingCopy';
import type { BrandSettings, CatalogItem, InvitationData, OrderRecord, RsvpEntry } from '../types';
import { IS_STATIC_MODE } from './assets';
import { createSeedStore, readStaticStore, slugifyClient, writeStaticStore } from '../data/staticStore';
import { cloudApi, compressFileToDataUrl, IS_CLOUD_SYNC_ENABLED } from './cloudStore';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: options?.body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request gagal (${res.status})`);
  }
  return data as T;
}

function makeId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Static (GitHub Pages) in-browser implementation
const staticApi = {
  getCatalog: async () => {
    const store = readStaticStore();
    const invMap = new Map(store.invitations.map((i) => [i.slug, i]));
    const items: CatalogItem[] = [...store.catalog]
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
    return { settings: store.settings, items };
  },

  updateCatalogItem: async (id: string, payload: Partial<CatalogItem>) => {
    const store = readStaticStore();
    const idx = store.catalog.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Item katalog tidak ditemukan');
    store.catalog[idx] = { ...store.catalog[idx], ...payload };
    writeStaticStore(store);
    return { ...store.catalog[idx], preview: null } as CatalogItem;
  },

  getSettings: async () => readStaticStore().settings,

  updateSettings: async (payload: Partial<BrandSettings>) => {
    const store = readStaticStore();
    store.settings = { ...store.settings, ...payload };
    writeStaticStore(store);
    return store.settings;
  },

  getInvitations: async () => {
    const store = readStaticStore();
    const counts: Record<string, { total: number; hadir: number; tidakHadir: number }> = {};
    for (const r of store.rsvps) {
      if (!counts[r.invitationSlug]) counts[r.invitationSlug] = { total: 0, hadir: 0, tidakHadir: 0 };
      counts[r.invitationSlug].total += 1;
      if (r.attendance === 'Hadir') counts[r.invitationSlug].hadir += 1;
      else counts[r.invitationSlug].tidakHadir += 1;
    }
    return store.invitations.map((inv) => ({
      ...inv,
      rsvpStats: counts[inv.slug] || { total: 0, hadir: 0, tidakHadir: 0 },
    }));
  },

  getInvitation: async (slug: string) => {
    const store = readStaticStore();
    const inv = store.invitations.find((i) => i.slug === slug);
    if (!inv) throw new Error('Undangan tidak ditemukan');
    const rsvps = store.rsvps
      .filter((r) => r.invitationSlug === inv.slug)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return { invitation: inv, rsvps, settings: store.settings };
  },

  createInvitation: async (payload: Partial<InvitationData>) => {
    const store = readStaticStore();
    const cleanSlug = slugifyClient(payload.slug || payload.coupleTitle || `undangan-${Date.now()}`);
    if (!cleanSlug) throw new Error('Slug URL tidak valid');
    if (store.invitations.some((i) => i.slug === cleanSlug)) {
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
      coverSlides: payload.coverSlides?.length ? payload.coverSlides : ['/images/couple-floral-cover.jpg'],
      gallery: payload.gallery?.length ? payload.gallery : ['/images/couple-kebaya-1.jpg', '/images/couple-kebaya-2.jpg'],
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
    store.invitations.unshift(created);
    writeStaticStore(store);
    return created;
  },

  updateInvitation: async (slug: string, payload: Partial<InvitationData>) => {
    const store = readStaticStore();
    const idx = store.invitations.findIndex((i) => i.slug === slug);
    if (idx === -1) throw new Error('Undangan tidak ditemukan');
    const existing = store.invitations[idx];
    const nextSlug = payload.slug ? slugifyClient(payload.slug) : existing.slug;
    if (nextSlug !== existing.slug && store.invitations.some((i) => i.slug === nextSlug)) {
      throw new Error(`Slug "${nextSlug}" sudah digunakan.`);
    }
    const updated: InvitationData = {
      ...existing,
      ...payload,
      id: existing.id,
      slug: nextSlug,
      updatedAt: new Date().toISOString(),
    };
    store.invitations[idx] = updated;
    if (nextSlug !== existing.slug) {
      store.rsvps.forEach((r) => {
        if (r.invitationSlug === existing.slug) r.invitationSlug = nextSlug;
      });
      store.catalog.forEach((c) => {
        if (c.demoSlug === existing.slug) c.demoSlug = nextSlug;
      });
    }
    writeStaticStore(store);
    return updated;
  },

  duplicateInvitation: async (slug: string, payload?: { newSlug?: string; coupleTitle?: string }) => {
    const store = readStaticStore();
    const src = store.invitations.find((i) => i.slug === slug);
    if (!src) throw new Error('Undangan sumber tidak ditemukan');
    const baseSlug = slugifyClient(payload?.newSlug || `${src.slug}-klien`);
    let finalSlug = baseSlug;
    let n = 2;
    while (store.invitations.some((i) => i.slug === finalSlug)) {
      finalSlug = `${baseSlug}-${n++}`;
    }
    const now = new Date().toISOString();
    const copy: InvitationData = {
      ...JSON.parse(JSON.stringify(src)),
      id: makeId(),
      slug: finalSlug,
      coupleTitle: payload?.coupleTitle || `${src.coupleTitle} (Baru)`,
      isDemo: false,
      createdAt: now,
      updatedAt: now,
    };
    store.invitations.unshift(copy);
    writeStaticStore(store);
    return copy;
  },

  deleteInvitation: async (slug: string) => {
    const store = readStaticStore();
    store.invitations = store.invitations.filter((i) => i.slug !== slug);
    store.rsvps = store.rsvps.filter((r) => r.invitationSlug !== slug);
    writeStaticStore(store);
    return { ok: true };
  },

  submitRsvp: async (
    slug: string,
    payload: { name: string; attendance: 'Hadir' | 'Tidak Hadir'; message: string }
  ) => {
    const store = readStaticStore();
    const entry: RsvpEntry = {
      id: makeId(),
      invitationSlug: slug,
      name: payload.name.trim().slice(0, 100),
      attendance: payload.attendance,
      message: payload.message.trim().slice(0, 500),
      createdAt: new Date().toISOString(),
    };
    store.rsvps.unshift(entry);
    writeStaticStore(store);
    return entry;
  },

  getAllRsvps: async () =>
    [...readStaticStore().rsvps].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),

  deleteRsvp: async (id: string) => {
    const store = readStaticStore();
    store.rsvps = store.rsvps.filter((r) => r.id !== id);
    writeStaticStore(store);
    return { ok: true };
  },

  uploadFile: compressFileToDataUrl,

  getOrders: async () =>
    [...(readStaticStore().orders || [])].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),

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
    const store = readStaticStore();
    const draft = payload.invitationDraft || {};
    const coupleTitle = String(draft.coupleTitle || '').trim();
    if (!coupleTitle) throw new Error('Nama pasangan / judul acara wajib diisi');

    let baseSlug = slugifyClient(draft.slug || coupleTitle || `klien-${Date.now()}`);
    if (!baseSlug) baseSlug = `klien-${Date.now()}`;
    let finalSlug = baseSlug;
    let n = 2;
    while (store.invitations.some((i) => i.slug === finalSlug)) {
      finalSlug = `${baseSlug}-${n++}`;
    }

    const now = new Date().toISOString();
    const newInv: InvitationData = {
      id: makeId(),
      slug: finalSlug,
      themeId: draft.themeId || payload.themeId || 'sage-classic',
      eventType: draft.eventType || 'wedding',
      isDemo: false,
      paymentStatus: 'Menunggu Pembayaran',
      coverSubtitleTop: draft.coverSubtitleTop || 'The Wedding Of',
      coverSubtitleTagline: draft.coverSubtitleTagline || 'We invited you to celebrate our wedding',
      coupleTitle,
      eventDateDisplay: draft.eventDateDisplay || 'Sabtu, 28 November 2027',
      eventIsoDate: draft.eventIsoDate || '2027-11-28T10:00:00+07:00',
      introHeading: draft.introHeading || 'Kedua Mempelai',
      introQuote:
        draft.introQuote ||
        '"Setiap kisah memiliki awal. Inilah awal perjalanan kami untuk melangkah bersama, saling menemani dalam setiap bab kehidupan."',
      person1: draft.person1 || {
        name: coupleTitle,
        roleLabel: 'Putri dari Keluarga',
        parents: 'Bapak ...\n&\nIbu ...',
        instagram: '',
        photo: '/images/couple-kebaya-1.jpg',
      },
      person2: draft.person2 === undefined ? null : draft.person2,
      eventIntroText:
        draft.eventIntroText ||
        'Bergabunglah bersama Kami menyaksikan sekaligus merayakan terbentuknya ikatan suci ini. Kami ingin Anda menjadi bagian dari hari istimewa kami.',
      events:
        Array.isArray(draft.events) && draft.events.length > 0
          ? draft.events
          : [
              {
                title: 'Akad Nikah',
                date: draft.eventDateDisplay || 'Sabtu, 28 November 2027',
                time: 'Pukul 09.00 WIB - Selesai',
                venueName: 'LOKASI ACARA',
                address: 'Alamat acara',
                mapsUrl: 'https://maps.google.com',
              },
            ],
      coverSlides:
        Array.isArray(draft.coverSlides) && draft.coverSlides.length > 0
          ? draft.coverSlides
          : ['/images/couple-floral-cover.jpg', '/images/couple-kebaya-1.jpg', '/images/couple-kebaya-2.jpg'],
      gallery:
        Array.isArray(draft.gallery) && draft.gallery.length > 0
          ? draft.gallery
          : [
              '/images/couple-kebaya-1.jpg',
              '/images/couple-kebaya-2.jpg',
              '/images/couple-bw-1.jpg',
              '/images/couple-bw-2.jpg',
              '/images/couple-floral-cover.jpg',
              '/images/couple-rings-detail.jpg',
            ],
      verseText:
        draft.verseText ||
        '"Dan di antara tanda-tanda kekuasaan-Nya diciptakan-Nya untukmu pasangan hidup dari jenismu sendiri supaya kamu dapat ketenangan hati dan dijadikannya kasih sayang di antara kamu. Sesungguhnya yang demikian menjadi tanda-tanda kebesaran-Nya bagi orang-orang yang berpikir".',
      verseRef: draft.verseRef || 'Q.S. Ar-Rum: 21',
      closingBody:
        draft.closingBody ||
        'Merupakan suatu kehormatan dan kebahagiaan bagi kami sekeluarga apabila Bapak/Ibu/Saudara/i {guestName} berkenan hadir untuk memberikan doa restu kepada kedua mempelai. Atas kehadiran serta doa restu, kami ucapkan terima kasih.',
      closingSignOff: draft.closingSignOff || 'Sampai Jumpa di Hari Bahagia Kami,',
      musicUrl: draft.musicUrl || '',
      musicPreset: draft.musicPreset || 'romantic-piano',
      enableGift: Boolean(draft.enableGift),
      gifts: Array.isArray(draft.gifts) ? draft.gifts : [],
      enableLoveStory: Boolean(draft.enableLoveStory),
      loveStory: Array.isArray(draft.loveStory) ? draft.loveStory : [],
      enableVirtualPhotobooth: Boolean(draft.enableVirtualPhotobooth),
      enableGuestDrive: Boolean(draft.enableGuestDrive),
      guestDriveUrl: draft.guestDriveUrl || '',
      enableVideoLoveStory: Boolean(draft.enableVideoLoveStory),
      videoLoveStoryUrl: draft.videoLoveStoryUrl || '',
      createdAt: now,
      updatedAt: now,
    };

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

    store.invitations.unshift(newInv);
    store.orders.unshift(order);
    writeStaticStore(store);
    return { order, invitation: newInv };
  },

  updateOrder: async (id: string, payload: Partial<OrderRecord>) => {
    const store = readStaticStore();
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) throw new Error('Pesanan tidak ditemukan');
    store.orders[idx] = { ...store.orders[idx], ...payload };
    if (payload.status) {
      const inv = store.invitations.find((i) => i.slug === store.orders[idx].invitationSlug);
      if (inv) {
        inv.paymentStatus = payload.status;
        inv.updatedAt = new Date().toISOString();
      } else if (store.orders[idx].invitationDraft) {
        const now = new Date().toISOString();
        store.invitations.unshift({
          ...(store.orders[idx].invitationDraft as InvitationData),
          id: makeId(),
          slug: store.orders[idx].invitationSlug,
          isDemo: false,
          paymentStatus: payload.status,
          createdAt: now,
          updatedAt: now,
        });
      }
    }
    writeStaticStore(store);
    return store.orders[idx];
  },

  deleteOrder: async (id: string) => {
    const store = readStaticStore();
    store.orders = store.orders.filter((o) => o.id !== id);
    writeStaticStore(store);
    return { ok: true };
  },
};

const serverApi = {
  getCatalog: () => request<{ settings: BrandSettings; items: CatalogItem[] }>('/api/catalog'),
  updateCatalogItem: (id: string, payload: Partial<CatalogItem>) =>
    request<CatalogItem>(`/api/catalog/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getSettings: () => request<BrandSettings>('/api/settings'),
  updateSettings: (payload: Partial<BrandSettings>) =>
    request<BrandSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getInvitations: () => request<InvitationData[]>('/api/invitations'),
  getInvitation: (slug: string) =>
    request<{ invitation: InvitationData; rsvps: RsvpEntry[]; settings: BrandSettings }>(
      `/api/invitations/${encodeURIComponent(slug)}`
    ),
  createInvitation: (payload: Partial<InvitationData>) =>
    request<InvitationData>('/api/invitations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateInvitation: (slug: string, payload: Partial<InvitationData>) =>
    request<InvitationData>(`/api/invitations/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  duplicateInvitation: (slug: string, payload?: { newSlug?: string; coupleTitle?: string }) =>
    request<InvitationData>(`/api/invitations/${encodeURIComponent(slug)}/duplicate`, {
      method: 'POST',
      body: JSON.stringify(payload || {}),
    }),
  deleteInvitation: (slug: string) =>
    request<{ ok: boolean }>(`/api/invitations/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    }),

  submitRsvp: (slug: string, payload: { name: string; attendance: 'Hadir' | 'Tidak Hadir'; message: string }) =>
    request<RsvpEntry>(`/api/invitations/${encodeURIComponent(slug)}/rsvp`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getAllRsvps: () => request<RsvpEntry[]>('/api/rsvps'),
  deleteRsvp: (id: string) =>
    request<{ ok: boolean }>(`/api/rsvps/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  uploadFile: async (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ url: string; originalName: string; size: number }>('/api/upload', {
      method: 'POST',
      body: fd,
    });
  },

  getOrders: () => request<OrderRecord[]>('/api/orders'),
  createOrder: (payload: {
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
  }) =>
    request<{ order: OrderRecord; invitation: InvitationData }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateOrder: (id: string, payload: Partial<OrderRecord>) =>
    request<OrderRecord>(`/api/orders/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteOrder: (id: string) =>
    request<{ ok: boolean }>(`/api/orders/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const STORAGE_MODE: 'server' | 'cloud' | 'local' = !IS_STATIC_MODE
  ? 'server'
  : IS_CLOUD_SYNC_ENABLED
  ? 'cloud'
  : 'local';

const storageApi = !IS_STATIC_MODE
  ? serverApi
  : IS_CLOUD_SYNC_ENABLED
  ? cloudApi
  : staticApi;


// Supply missing template demos without changing existing catalogs or customer data.
const defaults = createSeedStore();
const extraThemes = defaults.catalog.filter(item => item.category === 'animasi' && item.demoSlug.startsWith('demo-'));
const demos = new Map(defaults.invitations.filter(inv =>
  inv.isDemo && extraThemes.some(item => item.demoSlug === inv.slug)
).map(inv => [inv.slug, inv]));

export const api = {
  ...storageApi,
  async getCatalog() {
    const { settings, items } = await storageApi.getCatalog();
    for (const theme of extraThemes) {
      if (items.some(item => item.themeId === theme.themeId)) continue;
      const demo = demos.get(theme.demoSlug);
      if (!demo) continue;
      items.push({ ...theme, preview: {
        coupleTitle: demo.coupleTitle,
        coverSubtitleTop: demo.coverSubtitleTop,
        coverSubtitleTagline: demo.coverSubtitleTagline,
        eventDateDisplay: demo.eventDateDisplay,
        coverImage: demo.coverSlides[0],
        eventType: demo.eventType,
      } });
    }
    return { settings, items: items.sort((a,b) => a.order - b.order) };
  },
  async getInvitation(slug: string) {
    try {
      const result = await storageApi.getInvitation(slug);
      return { ...result, invitation: weddingCopy(result.invitation) };
    } catch (error) {
      const demo = demos.get(slug);
      if (!demo || !(error instanceof Error) || !/tidak ditemukan/i.test(error.message)) throw error;
      return { invitation: demo, settings: await storageApi.getSettings(), rsvps: [] as RsvpEntry[] };
    }
  },
};
