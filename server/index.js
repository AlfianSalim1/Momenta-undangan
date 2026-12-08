import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readStore, writeStore, slugify } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const CLIENT_DIST_DIR = path.resolve(__dirname, '..', 'client', 'dist');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp3', '.m4a', '.ogg', '.wav'].includes(ext)
      ? ext
      : '.bin';
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 12 * 1024 * 1024 },
});

// Health
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'momenta-invitation-api' });
});

// Brand Settings
app.get('/api/settings', (_req, res) => {
  const store = readStore();
  res.json(store.settings);
});

app.put('/api/settings', (req, res) => {
  const store = readStore();
  const allowed = [
    'brandName',
    'shortName',
    'catalogHeading',
    'catalogSubtitle',
    'whatsappNumber',
    'instagramHandle',
    'whatsappOrderTemplate',
    'guestShareTemplate',
    'guestTutorialVideoUrl',
  ];
  for (const key of allowed) {
    if (typeof req.body[key] === 'string') {
      store.settings[key] = req.body[key];
    }
  }
  if (typeof req.body.basePrice === 'number') {
    store.settings.basePrice = req.body.basePrice;
  }
  if (Array.isArray(req.body.addons)) {
    store.settings.addons = req.body.addons;
  }
  if (Array.isArray(req.body.paymentAccounts)) {
    store.settings.paymentAccounts = req.body.paymentAccounts;
  }
  writeStore(store);
  res.json(store.settings);
});

// Catalog (public & admin)
app.get('/api/catalog', (_req, res) => {
  const store = readStore();
  const invMap = new Map(store.invitations.map((inv) => [inv.slug, inv]));
  const items = [...store.catalog]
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
  res.json({
    settings: store.settings,
    items,
  });
});

app.put('/api/catalog/:id', (req, res) => {
  const store = readStore();
  const idx = store.catalog.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Item katalog tidak ditemukan' });

  const editable = ['label', 'subtitle', 'category', 'subcategory', 'themeId', 'demoSlug', 'isNew', 'featured', 'visible', 'order'];
  for (const key of editable) {
    if (req.body[key] !== undefined) {
      store.catalog[idx][key] = req.body[key];
    }
  }
  writeStore(store);
  res.json(store.catalog[idx]);
});

// Invitations CRUD
app.get('/api/invitations', (_req, res) => {
  const store = readStore();
  const counts = {};
  for (const r of store.rsvps) {
    if (!counts[r.invitationSlug]) {
      counts[r.invitationSlug] = { total: 0, hadir: 0, tidakHadir: 0 };
    }
    counts[r.invitationSlug].total += 1;
    if (r.attendance === 'Hadir') counts[r.invitationSlug].hadir += 1;
    else counts[r.invitationSlug].tidakHadir += 1;
  }

  const list = store.invitations.map((inv) => ({
    ...inv,
    rsvpStats: counts[inv.slug] || { total: 0, hadir: 0, tidakHadir: 0 },
  }));
  res.json(list);
});

app.get('/api/invitations/:slug', (req, res) => {
  const store = readStore();
  const inv = store.invitations.find((item) => item.slug === req.params.slug);
  if (!inv) return res.status(404).json({ error: 'Undangan tidak ditemukan' });

  const rsvps = store.rsvps
    .filter((r) => r.invitationSlug === inv.slug)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({
    invitation: inv,
    rsvps,
    settings: store.settings,
  });
});

app.post('/api/invitations', (req, res) => {
  const store = readStore();
  const payload = req.body || {};
  const cleanSlug = slugify(payload.slug || payload.coupleTitle || `undangan-${Date.now()}`);
  if (!cleanSlug) return res.status(400).json({ error: 'Slug URL tidak valid' });
  if (store.invitations.some((i) => i.slug === cleanSlug)) {
    return res.status(409).json({ error: `Slug "${cleanSlug}" sudah digunakan, silakan gunakan nama link lain.` });
  }

  const now = new Date().toISOString();
  const newInv = {
    id: crypto.randomUUID(),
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
    introQuote:
      payload.introQuote ||
      '"Setiap kisah memiliki awal. Inilah awal perjalanan kami untuk melangkah bersama, saling menemani dalam setiap bab kehidupan."',
    person1: payload.person1 || {
      name: 'Mempelai Wanita',
      roleLabel: 'Putri dari Keluarga',
      parents: 'Bapak ...\n&\nIbu ...',
      instagram: '',
      photo: '/images/couple-kebaya-1.jpg',
    },
    person2: payload.person2 === undefined
      ? {
          name: 'Mempelai Pria',
          roleLabel: 'Putra dari Keluarga',
          parents: 'Bapak ...\n&\nIbu ...',
          instagram: '',
          photo: '/images/couple-kebaya-2.jpg',
        }
      : payload.person2,
    eventIntroText:
      payload.eventIntroText ||
      'Bergabunglah bersama Kami menyaksikan sekaligus merayakan terbentuknya ikatan suci ini. Kami ingin Anda menjadi bagian dari hari istimewa kami.',
    events: Array.isArray(payload.events) && payload.events.length > 0
      ? payload.events
      : [
          {
            title: 'Akad Nikah',
            date: payload.eventDateDisplay || 'Sabtu, 19 Juni 2027',
            time: 'Pukul 09.00 WIB - Selesai',
            venueName: 'KEDIAMAN MEMPELAI WANITA',
            address: 'Alamat lengkap lokasi acara',
            mapsUrl: 'https://maps.google.com',
          },
        ],
    coverSlides:
      Array.isArray(payload.coverSlides) && payload.coverSlides.length > 0
        ? payload.coverSlides
        : ['/images/couple-floral-cover.jpg', '/images/couple-kebaya-1.jpg', '/images/couple-kebaya-2.jpg'],
    gallery:
      Array.isArray(payload.gallery) && payload.gallery.length > 0
        ? payload.gallery
        : [
            '/images/couple-kebaya-1.jpg',
            '/images/couple-kebaya-2.jpg',
            '/images/couple-bw-1.jpg',
            '/images/couple-bw-2.jpg',
            '/images/couple-floral-cover.jpg',
            '/images/couple-kebaya-1.jpg',
          ],
    verseText:
      payload.verseText ||
      '"Dan di antara tanda-tanda kekuasaan-Nya diciptakan-Nya untukmu pasangan hidup dari jenismu sendiri supaya kamu dapat ketenangan hati dan dijadikannya kasih sayang di antara kamu. Sesungguhnya yang demikian menjadi tanda-tanda kebesaran-Nya bagi orang-orang yang berpikir".',
    verseRef: payload.verseRef || 'Q.S. Ar-Rum: 21',
    closingBody:
      payload.closingBody ||
      'Merupakan suatu kehormatan dan kebahagiaan bagi kami sekeluarga apabila Bapak/Ibu/Saudara/i {guestName} berkenan hadir untuk memberikan doa restu kepada kedua mempelai. Atas kehadiran serta doa restu, kami ucapkan terima kasih.',
    closingSignOff: payload.closingSignOff || 'Sampai Jumpa di Hari Bahagia Kami,',
    musicUrl: payload.musicUrl || '',
    musicPreset: payload.musicPreset || 'romantic-piano',
    enableGift: Boolean(payload.enableGift),
    gifts: Array.isArray(payload.gifts) ? payload.gifts : [],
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

  store.invitations.unshift(newInv);
  writeStore(store);
  res.status(201).json(newInv);
});

app.put('/api/invitations/:slug', (req, res) => {
  const store = readStore();
  const idx = store.invitations.findIndex((i) => i.slug === req.params.slug);
  if (idx === -1) return res.status(404).json({ error: 'Undangan tidak ditemukan' });

  const existing = store.invitations[idx];
  const payload = req.body || {};
  const nextSlug = payload.slug ? slugify(payload.slug) : existing.slug;
  if (!nextSlug) return res.status(400).json({ error: 'Slug URL tidak valid' });
  if (nextSlug !== existing.slug && store.invitations.some((i) => i.slug === nextSlug)) {
    return res.status(409).json({ error: `Slug "${nextSlug}" sudah digunakan.` });
  }

  const updated = {
    ...existing,
    ...payload,
    id: existing.id,
    slug: nextSlug,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };
  store.invitations[idx] = updated;

  if (nextSlug !== existing.slug) {
    for (const r of store.rsvps) {
      if (r.invitationSlug === existing.slug) r.invitationSlug = nextSlug;
    }
    for (const c of store.catalog) {
      if (c.demoSlug === existing.slug) c.demoSlug = nextSlug;
    }
  }

  writeStore(store);
  res.json(updated);
});

app.post('/api/invitations/:slug/duplicate', (req, res) => {
  const store = readStore();
  const source = store.invitations.find((i) => i.slug === req.params.slug);
  if (!source) return res.status(404).json({ error: 'Undangan sumber tidak ditemukan' });

  let baseSlug = slugify(req.body?.newSlug || `${source.slug}-klien`);
  let finalSlug = baseSlug;
  let counter = 2;
  while (store.invitations.some((i) => i.slug === finalSlug)) {
    finalSlug = `${baseSlug}-${counter++}`;
  }

  const now = new Date().toISOString();
  const copy = {
    ...JSON.parse(JSON.stringify(source)),
    id: crypto.randomUUID(),
    slug: finalSlug,
    coupleTitle: req.body?.coupleTitle || `${source.coupleTitle} (Baru)`,
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };
  store.invitations.unshift(copy);
  writeStore(store);
  res.status(201).json(copy);
});

app.delete('/api/invitations/:slug', (req, res) => {
  const store = readStore();
  const idx = store.invitations.findIndex((i) => i.slug === req.params.slug);
  if (idx === -1) return res.status(404).json({ error: 'Undangan tidak ditemukan' });

  store.invitations.splice(idx, 1);
  store.rsvps = store.rsvps.filter((r) => r.invitationSlug !== req.params.slug);
  writeStore(store);
  res.json({ ok: true });
});

// RSVPs
app.get('/api/invitations/:slug/rsvps', (req, res) => {
  const store = readStore();
  const list = store.rsvps
    .filter((r) => r.invitationSlug === req.params.slug)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(list);
});

app.post('/api/invitations/:slug/rsvp', (req, res) => {
  const store = readStore();
  const inv = store.invitations.find((i) => i.slug === req.params.slug);
  if (!inv) return res.status(404).json({ error: 'Undangan tidak ditemukan' });

  const name = String(req.body?.name || '').trim().slice(0, 100);
  const attendance = req.body?.attendance === 'Tidak Hadir' ? 'Tidak Hadir' : 'Hadir';
  const message = String(req.body?.message || '').trim().slice(0, 500);

  if (!name) return res.status(400).json({ error: 'Nama lengkap wajib diisi' });
  if (!req.body?.attendance || !['Hadir', 'Tidak Hadir'].includes(req.body.attendance)) {
    return res.status(400).json({ error: 'Silakan pilih status kehadiran' });
  }

  const entry = {
    id: crypto.randomUUID(),
    invitationSlug: inv.slug,
    name,
    attendance,
    message,
    createdAt: new Date().toISOString(),
  };

  store.rsvps.unshift(entry);
  writeStore(store);
  res.status(201).json(entry);
});

app.get('/api/rsvps', (_req, res) => {
  const store = readStore();
  const sorted = [...store.rsvps].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  res.json(sorted);
});

app.delete('/api/rsvps/:id', (req, res) => {
  const store = readStore();
  const before = store.rsvps.length;
  store.rsvps = store.rsvps.filter((r) => r.id !== req.params.id);
  if (store.rsvps.length === before) {
    return res.status(404).json({ error: 'Ucapan RSVP tidak ditemukan' });
  }
  writeStore(store);
  res.json({ ok: true });
});

// Orders (Pemesanan — otomatis sinkron ke Buat Undangan Klien Baru)
app.get('/api/orders', (_req, res) => {
  const store = readStore();
  const sorted = [...(store.orders || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  res.json(sorted);
});

app.post('/api/orders', (req, res) => {
  const store = readStore();
  const body = req.body || {};
  const draft = body.invitationDraft || {};
  const coupleTitle = String(draft.coupleTitle || body.coupleTitle || '').trim();
  if (!coupleTitle) {
    return res.status(400).json({ error: 'Nama pasangan / judul acara wajib diisi' });
  }

  let baseSlug = slugify(draft.slug || coupleTitle || `klien-${Date.now()}`);
  if (!baseSlug) baseSlug = `klien-${Date.now()}`;
  let finalSlug = baseSlug;
  let counter = 2;
  while (store.invitations.some((i) => i.slug === finalSlug)) {
    finalSlug = `${baseSlug}-${counter++}`;
  }

  const now = new Date().toISOString();
  const newInv = {
    id: crypto.randomUUID(),
    slug: finalSlug,
    themeId: draft.themeId || body.themeId || 'sage-classic',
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

  const orderCode = `MNT-${String(Date.now()).slice(-6)}`;
  const order = {
    id: crypto.randomUUID(),
    orderCode,
    customerName: String(body.customerName || coupleTitle).trim(),
    customerWhatsapp: String(body.customerWhatsapp || '').trim(),
    themeId: newInv.themeId,
    themeName: String(body.themeName || newInv.themeId),
    basePrice: Number(body.basePrice || store.settings.basePrice || 100000),
    selectedAddonIds: Array.isArray(body.selectedAddonIds) ? body.selectedAddonIds : [],
    selectedAddonNames: Array.isArray(body.selectedAddonNames) ? body.selectedAddonNames : [],
    totalPrice: Number(body.totalPrice || 100000),
    selectedBank: String(body.selectedBank || 'Bank BCA'),
    notes: String(body.notes || '').trim(),
    status: 'Menunggu Pembayaran',
    invitationSlug: newInv.slug,
    invitationDraft: newInv,
    createdAt: now,
  };

  store.invitations.unshift(newInv);
  if (!Array.isArray(store.orders)) store.orders = [];
  store.orders.unshift(order);
  writeStore(store);

  res.status(201).json({ order, invitation: newInv });
});

app.put('/api/orders/:id', (req, res) => {
  const store = readStore();
  const idx = (store.orders || []).findIndex((o) => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Pesanan tidak ditemukan' });
  const allowed = ['status', 'notes', 'selectedBank'];
  for (const key of allowed) {
    if (req.body?.[key] !== undefined) {
      store.orders[idx][key] = req.body[key];
    }
  }
  // Sync payment status to matching client invitation automatically!
  if (req.body?.status) {
    const inv = store.invitations.find((i) => i.slug === store.orders[idx].invitationSlug);
    if (inv) {
      inv.paymentStatus = req.body.status;
    }
  }
  writeStore(store);
  res.json(store.orders[idx]);
});

app.delete('/api/orders/:id', (req, res) => {
  const store = readStore();
  store.orders = (store.orders || []).filter((o) => o.id !== req.params.id);
  writeStore(store);
  res.json({ ok: true });
});

// File upload (photo / audio)
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Tidak ada file yang diunggah' });
  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    originalName: req.file.originalname,
    size: req.file.size,
  });
});

// Serve built SPA in production
if (fs.existsSync(CLIENT_DIST_DIR)) {
  app.use(express.static(CLIENT_DIST_DIR));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(CLIENT_DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`[Momenta Server] API & App aktif di http://localhost:${PORT}`);
});
