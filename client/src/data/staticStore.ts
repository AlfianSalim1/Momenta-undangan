import { weddingCopy } from './weddingCopy';
import type { BrandSettings, CatalogItem, InvitationData, OrderRecord, RsvpEntry } from '../types';

export interface StaticStoreData {
  settings: BrandSettings;
  catalog: Omit<CatalogItem, 'preview'>[];
  invitations: InvitationData[];
  rsvps: RsvpEntry[];
  orders: OrderRecord[];
}

export const DEFAULT_BASE_PRICE = 100000;

export const DEFAULT_ADDONS = [
  {
    id: 'virtual-photobooth' as const,
    name: 'Virtual Photobooth',
    price: 50000,
    description:
      'Diberikan melalui Link Khusus Pengantin terpisah (tidak muncul di dalam undangan). Tamu bisa selfie atau unggah foto dengan bingkai eksklusif Momenta & nama pasangan, lalu unduh ke HP.',
  },
  {
    id: 'guest-drive' as const,
    name: 'Galeri Drive Foto dari HP Tamu',
    price: 50000,
    description:
      'Diberikan melalui Link Khusus Pengantin terpisah agar tamu mudah mengunggah foto & video momen candid dari HP mereka langsung ke Google Drive acara pengantin.',
  },
  {
    id: 'video-lovestory' as const,
    name: 'Video Love Story',
    price: 35000,
    description:
      'Diberikan melalui Link Khusus Pengantin terpisah berisi pemutaran video animasi / cinematic kisah cinta pasangan dalam kualitas HD.',
    sampleUrl:
      'https://drive.google.com/file/d/1WuxLdm6Cz6FO6UTRBcQDjAd_A8csVzCx/view?usp=drivesdk',
  },
];

export const DEFAULT_PAYMENT_ACCOUNTS = [
  { bank: 'Bank BCA', accountNumber: 'xxxx', accountHolder: 'Momenta Photobooth' },
  { bank: 'Bank Mandiri', accountNumber: 'xxxx', accountHolder: 'Momenta Photobooth' },
  { bank: 'Bank BRI', accountNumber: 'xxxx', accountHolder: 'Momenta Photobooth' },
  { bank: 'DANA / E-Wallet', accountNumber: 'xxxx', accountHolder: 'Momenta Photobooth' },
];

// Permanent storage key — NEVER bump this key so user-created invitations & orders survive all future deploys.
const STORAGE_KEY = 'momenta_invitation_store_main';
const LEGACY_STORAGE_KEYS = [
  'momenta_invitation_static_store_v4',
  'momenta_invitation_static_store_v3',
  'momenta_invitation_static_store_v2',
  'momenta_invitation_static_store_v1',
];

export function createSeedStore(): StaticStoreData {
  const now = Date.now();
  const daysAgo = (d: number, hours = 0) =>
    new Date(now - d * 86400000 - hours * 3600000).toISOString();

  const defaultSettings: BrandSettings = {
    brandName: 'Momenta Photobooth & Videobooth',
    shortName: 'Momenta Photobooth',
    catalogHeading: 'PILIHAN TEMA',
    catalogSubtitle: 'Tekan Tombol di bawah untuk melihat katalog undangan kami.',
    whatsappNumber: '6285708561320',
    instagramHandle: 'momenta.photoboothh',
    whatsappOrderTemplate:
      'Halo Momenta Photobooth, saya tertarik memesan undangan digital tema {themeName} ({demoLabel}). Mohon info harga & cara pemesanannya ya!',
    guestShareTemplate:
      'Kepada Yth.\nBapak/Ibu/Saudara/i {guestName}\n\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara bahagia kami:\n\n*{coupleTitle}*\n{eventDate}\n\nInfo lengkap & konfirmasi kehadiran dapat diakses melalui tautan berikut:\n{inviteUrl}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nTerima kasih.',
    basePrice: DEFAULT_BASE_PRICE,
    addons: DEFAULT_ADDONS,
    paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
    guestTutorialVideoUrl:
      'https://drive.google.com/file/d/1lhkm-iZ0K9Ln0ZjzLLAHEdRIytExQPVe/view?usp=drivesdk',
  };

  const defaultGallery = [
    '/images/couple-kebaya-1.jpg',
    '/images/couple-kebaya-2.jpg',
    '/images/couple-bw-1.jpg',
    '/images/couple-bw-2.jpg',
    '/images/couple-floral-cover.jpg',
    '/images/couple-rings-detail.jpg',
  ];

  const defaultCoverSlides = [
    '/images/couple-floral-cover.jpg',
    '/images/couple-kebaya-1.jpg',
    '/images/couple-kebaya-2.jpg',
    '/images/couple-bw-1.jpg',
    '/images/couple-bw-2.jpg',
    '/images/couple-rings-detail.jpg',
  ];

  const darkCoverSlides = [
    '/images/couple-dark-luxury.jpg',
    '/images/couple-bw-2.jpg',
    '/images/couple-rings-detail.jpg',
  ];

  const gardenCoverSlides = [
    '/images/couple-pastel-garden.jpg',
    '/images/couple-rings-detail.jpg',
    '/images/couple-floral-cover.jpg',
  ];

  const catalog: Omit<CatalogItem, 'preview'>[] = [
    { id: 'cat-sage-classic', label: 'Demo 09', subtitle: 'Sage Classic', category: 'wedding', subcategory: '', themeId: 'sage-classic', demoSlug: 'nadia-rafi', isNew: true, featured: true, visible: true, order: 1 },
    { id: 'cat-noir-gold', label: 'Demo 08', subtitle: 'Noir Gold', category: 'wedding', subcategory: '', themeId: 'noir-gold', demoSlug: 'alya-dimas', isNew: true, featured: false, visible: true, order: 2 },
    { id: 'cat-dusty-rose', label: 'Demo 07', subtitle: 'Dusty Rose', category: 'wedding', subcategory: '', themeId: 'dusty-rose', demoSlug: 'clara-bima', isNew: true, featured: false, visible: true, order: 3 },
    { id: 'cat-midnight-navy', label: 'Demo 06', subtitle: 'Midnight Navy', category: 'wedding', subcategory: '', themeId: 'midnight-navy', demoSlug: 'zhea-andy', isNew: true, featured: false, visible: true, order: 4 },
    { id: 'cat-ivory-editorial', label: 'Demo 05', subtitle: 'Ivory Editorial', category: 'wedding', subcategory: '', themeId: 'ivory-editorial', demoSlug: 'indah-galih', isNew: true, featured: false, visible: true, order: 5 },
    { id: 'cat-terracotta-boho', label: 'Demo 04', subtitle: 'Terracotta Boho', category: 'wedding', subcategory: '', themeId: 'terracotta-boho', demoSlug: 'salsa-farhan', isNew: false, featured: false, visible: true, order: 6 },
    { id: 'cat-emerald-royal', label: 'Demo 03', subtitle: 'Emerald Royal', category: 'wedding', subcategory: '', themeId: 'emerald-royal', demoSlug: 'putri-bagas', isNew: false, featured: false, visible: true, order: 7 },
    { id: 'cat-mocha-minimalist', label: 'Demo 02', subtitle: 'Mocha Minimalist', category: 'wedding', subcategory: '', themeId: 'mocha-minimalist', demoSlug: 'dina-reza', isNew: false, featured: false, visible: true, order: 8 },
    { id: 'cat-monochrome-vogue', label: 'Demo 01', subtitle: 'Monochrome Vogue', category: 'wedding', subcategory: '', themeId: 'monochrome-vogue', demoSlug: 'lara-kevin', isNew: false, featured: false, visible: true, order: 9 },
    { id: 'cat-animasi-1', label: 'Animasi 1', subtitle: 'Mempelai Muslim', category: 'animasi', subcategory: '', themeId: 'animasi-botanical', demoSlug: 'hana-fajar', isNew: true, featured: false, visible: true, order: 10 },
    { id: 'cat-animasi-2', label: 'Animasi 2', subtitle: 'Formal Tanpa Hijab', category: 'animasi', subcategory: '', themeId: 'animasi-sparkle', demoSlug: 'rani-ilham', isNew: true, featured: false, visible: true, order: 11 },
    { id: 'cat-animasi-3', label: 'Animasi 3', subtitle: 'Adat Jawa', category: 'animasi', subcategory: '', themeId: 'animasi-clouds', demoSlug: 'tiara-yoga', isNew: false, featured: false, visible: true, order: 12 },
    { id: 'cat-animasi-4', label: 'Animasi 4', subtitle: 'Sulawesi · Bugis–Makassar', category: 'animasi', subcategory: '', themeId: 'animasi-bugis', demoSlug: 'demo-bugis-makassar', isNew: true, featured: false, visible: true, order: 12.5 },
    { id: 'cat-animasi-5', label: 'Animasi 5', subtitle: 'Blooming Botanical', category: 'animasi', subcategory: '', themeId: 'animasi-blooming-botanical', demoSlug: 'demo-blooming-botanical', isNew: false, featured: false, visible: true, order: 12.6 },
    { id: 'cat-animasi-6', label: 'Animasi 6', subtitle: 'Golden Sparkle', category: 'animasi', subcategory: '', themeId: 'animasi-golden-sparkle', demoSlug: 'demo-golden-sparkle', isNew: false, featured: false, visible: true, order: 12.7 },
    { id: 'cat-animasi-7', label: 'Animasi 7', subtitle: 'Pastel Clouds', category: 'animasi', subcategory: '', themeId: 'animasi-pastel-clouds', demoSlug: 'demo-pastel-clouds', isNew: false, featured: false, visible: true, order: 12.8 },
    { id: 'cat-birthday-1', label: 'Birthday 1', subtitle: 'Blush Ribbon', category: 'non-wedding', subcategory: 'Birthday', themeId: 'birthday-blush', demoSlug: 'indah-birthday', isNew: true, featured: false, visible: true, order: 13 },
    { id: 'cat-birthday-2', label: 'Birthday 2', subtitle: 'Sweet Gold Party', category: 'non-wedding', subcategory: 'Birthday', themeId: 'birthday-gold', demoSlug: 'keisha-sweet17', isNew: false, featured: false, visible: true, order: 14 },
    { id: 'cat-khitan-1', label: 'Khitan & Aqiqah 1', subtitle: 'Sky Crescent', category: 'non-wedding', subcategory: 'Khitan & Aqiqah', themeId: 'khitan-sky', demoSlug: 'rayyan-khitan', isNew: true, featured: false, visible: true, order: 15 },
    { id: 'cat-khitan-2', label: 'Khitan & Aqiqah 2', subtitle: 'Olive Mubarak', category: 'non-wedding', subcategory: 'Khitan & Aqiqah', themeId: 'khitan-olive', demoSlug: 'arsyila-aqiqah', isNew: false, featured: false, visible: true, order: 16 },
  ];

  const makeWedding = (cfg: {
    id: string;
    slug: string;
    themeId: string;
    coupleTitle: string;
    eventDateDisplay: string;
    eventIsoDate: string;
    brideName: string;
    brideParents: string;
    brideInstagram?: string;
    groomName: string;
    groomParents: string;
    groomInstagram?: string;
    venueName?: string;
    venueAddress?: string;
    mapsUrl?: string;
    akadTime?: string;
    resepsiTime?: string;
    coverSlides?: string[];
    gallery?: string[];
    bridePhoto?: string;
    groomPhoto?: string;
    enableGift?: boolean;
    gifts?: { bank: string; accountNumber: string; accountHolder: string }[];
    paymentStatus?: 'Menunggu Pembayaran' | 'Lunas' | 'Selesai';
    enableLoveStory?: boolean;
    loveStory?: { year: string; title: string; story: string }[];
    enableVirtualPhotobooth?: boolean;
    enableGuestDrive?: boolean;
    guestDriveUrl?: string;
    enableVideoLoveStory?: boolean;
    videoLoveStoryUrl?: string;
  }): InvitationData => weddingCopy<InvitationData>({
    id: cfg.id,
    slug: cfg.slug,
    themeId: cfg.themeId,
    eventType: 'wedding',
    isDemo: true,
    paymentStatus: cfg.paymentStatus || 'Lunas',
    coverSubtitleTop: 'The Wedding Of',
    coverSubtitleTagline: 'We invited you to celebrate our wedding',
    coupleTitle: cfg.coupleTitle,
    eventDateDisplay: cfg.eventDateDisplay,
    eventIsoDate: cfg.eventIsoDate,
    introHeading: 'Kedua Mempelai',
    introQuote:
      '"Setiap kisah memiliki awal. Inilah awal perjalanan kami untuk melangkah bersama, saling menemani dalam setiap bab kehidupan."',
    person1: {
      name: cfg.brideName,
      roleLabel: 'Putri dari Keluarga',
      parents: cfg.brideParents,
      instagram: cfg.brideInstagram || 'momentaphotobooth',
      photo: cfg.bridePhoto || '/images/couple-kebaya-1.jpg',
    },
    person2: {
      name: cfg.groomName,
      roleLabel: 'Putra dari Keluarga',
      parents: cfg.groomParents,
      instagram: cfg.groomInstagram || '',
      photo: cfg.groomPhoto || '/images/couple-kebaya-2.jpg',
    },
    eventIntroText:
      'Bergabunglah bersama Kami menyaksikan sekaligus merayakan terbentuknya ikatan suci ini. Kami ingin Anda menjadi bagian dari hari istimewa kami.',
    events: [
      {
        title: 'Akad Nikah',
        date: cfg.eventDateDisplay,
        time: cfg.akadTime || 'Pukul 09.00 WIB - Selesai',
        venueName: cfg.venueName || 'KEDIAMAN MEMPELAI WANITA',
        address:
          cfg.venueAddress ||
          'Jl. Pendidikan, Dsn. Bunga Sari, Desa Bangun Karya, Kec. Tomoni, Kab. Luwu Timur',
        mapsUrl: cfg.mapsUrl || 'https://maps.google.com/?q=Tomoni+Luwu+Timur',
      },
      {
        title: 'Acara Resepsi',
        date: cfg.eventDateDisplay,
        time: cfg.resepsiTime || 'Pukul 11.00 WIB - Selesai',
        venueName: cfg.venueName || 'KEDIAMAN MEMPELAI WANITA',
        address:
          cfg.venueAddress ||
          'Jl. Pendidikan, Dsn. Bunga Sari, Desa Bangun Karya, Kec. Tomoni, Kab. Luwu Timur',
        mapsUrl: cfg.mapsUrl || 'https://maps.google.com/?q=Tomoni+Luwu+Timur',
      },
    ],
    coverSlides: cfg.coverSlides || defaultCoverSlides,
    gallery: cfg.gallery || defaultGallery,
    enableLoveStory: Boolean(cfg.enableLoveStory),
    loveStory: cfg.loveStory || [],
    enableVirtualPhotobooth: Boolean(cfg.enableVirtualPhotobooth),
    enableGuestDrive: Boolean(cfg.enableGuestDrive),
    guestDriveUrl: cfg.guestDriveUrl || '',
    enableVideoLoveStory: Boolean(cfg.enableVideoLoveStory),
    videoLoveStoryUrl: cfg.videoLoveStoryUrl || '',
    verseText:
      '"Dan di antara tanda-tanda kekuasaan-Nya diciptakan-Nya untukmu pasangan hidup dari jenismu sendiri supaya kamu dapat ketenangan hati dan dijadikannya kasih sayang di antara kamu. Sesungguhnya yang demikian menjadi tanda-tanda kebesaran-Nya bagi orang-orang yang berpikir".',
    verseRef: 'Q.S. Ar-Rum: 21',
    closingBody:
      'Merupakan suatu kehormatan dan kebahagiaan bagi kami sekeluarga apabila Bapak/Ibu/Saudara/i {guestName} berkenan hadir untuk memberikan doa restu kepada kedua mempelai. Atas kehadiran serta doa restu, kami ucapkan terima kasih.',
    closingSignOff: 'Sampai Jumpa di Hari Bahagia Kami,',
    musicUrl: '',
    musicPreset: 'romantic-piano',
    enableGift: Boolean(cfg.enableGift),
    gifts: cfg.gifts || [],
    createdAt: daysAgo(10),
    updatedAt: daysAgo(1),
  });

  const invitations: InvitationData[] = [
    makeWedding({
      id: 'inv-nadia-rafi',
      slug: 'nadia-rafi',
      themeId: 'sage-classic',
      coupleTitle: 'Nadia & Rafi',
      eventDateDisplay: 'Sabtu, 19 Juni 2027',
      eventIsoDate: '2027-06-19T10:00:00+07:00',
      brideName: 'Nadia Rahmawati',
      brideParents: 'Bapak Hendra Wijaya\n&\nIbu Siti Aminah',
      brideInstagram: 'nadiarahma.id',
      groomName: 'Rafi Pratama',
      groomParents: 'Bapak Darmawan Putra\n&\nIbu Lestari Ningrum',
      groomInstagram: 'rafipratama.id',
      akadTime: 'Pukul 10.00 WIB - Selesai',
      resepsiTime: 'Pukul 18.00 WIB - Selesai',
      paymentStatus: 'Lunas',
      enableLoveStory: true,
      enableVirtualPhotobooth: true,
      enableGuestDrive: true,
      guestDriveUrl: 'https://drive.google.com',
      enableVideoLoveStory: true,
      videoLoveStoryUrl:
        'https://drive.google.com/file/d/1WuxLdm6Cz6FO6UTRBcQDjAd_A8csVzCx/view?usp=drivesdk',
      loveStory: [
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
      ],
      enableGift: true,
      gifts: [
        { bank: 'Bank BCA', accountNumber: '7410982341', accountHolder: 'Nadia Rahmawati' },
        { bank: 'Bank Mandiri', accountNumber: '1340019283746', accountHolder: 'Rafi Pratama' },
      ],
    }),
    makeWedding({
      id: 'inv-alya-dimas',
      slug: 'alya-dimas',
      themeId: 'noir-gold',
      coupleTitle: 'Alya & Dimas',
      eventDateDisplay: 'Minggu, 25 Juli 2027',
      eventIsoDate: '2027-07-25T10:00:00+07:00',
      brideName: 'Alya Maheswari',
      brideParents: 'Bapak Budi Santoso\n&\nIbu Ratna Dewi',
      groomName: 'Dimas Aditya',
      groomParents: 'Bapak Agus Prawiro\n&\nIbu Sri Wahyuni',
      venueName: 'GRAND BALLROOM CLARION',
      venueAddress: 'Jl. A.P. Pettarani No. 3, Kota Makassar, Sulawesi Selatan',
      mapsUrl: 'https://maps.google.com/?q=Makassar',
      coverSlides: darkCoverSlides,
      bridePhoto: '/images/couple-dark-luxury.jpg',
      groomPhoto: '/images/couple-dark-luxury.jpg',
      gallery: ['/images/couple-dark-luxury.jpg', '/images/couple-rings-detail.jpg', '/images/couple-bw-1.jpg', '/images/couple-bw-2.jpg', '/images/couple-kebaya-1.jpg', '/images/couple-kebaya-2.jpg'],
      enableGift: true,
      gifts: [{ bank: 'Bank BRI', accountNumber: '0098123456789', accountHolder: 'Alya Maheswari' }],
    }),
    makeWedding({
      id: 'inv-clara-bima',
      slug: 'clara-bima',
      themeId: 'dusty-rose',
      coupleTitle: 'Clara & Bima',
      eventDateDisplay: 'Sabtu, 14 Agustus 2027',
      eventIsoDate: '2027-08-14T09:00:00+07:00',
      brideName: 'Clara Azzahra',
      brideParents: 'Bapak Surya Kusuma\n&\nIbu Melati Putri',
      groomName: 'Bima Sakti',
      groomParents: 'Bapak Bambang Hermawan\n&\nIbu Nurul Hidayah',
      venueName: 'GARDEN PAVILION ROSA',
      venueAddress: 'Jl. Melati Indah No. 28, Bandung, Jawa Barat',
      mapsUrl: 'https://maps.google.com/?q=Bandung',
      coverSlides: gardenCoverSlides,
      bridePhoto: '/images/couple-pastel-garden.jpg',
      groomPhoto: '/images/couple-pastel-garden.jpg',
      gallery: ['/images/couple-pastel-garden.jpg', '/images/couple-rings-detail.jpg', '/images/couple-floral-cover.jpg', '/images/couple-kebaya-2.jpg', '/images/couple-bw-1.jpg', '/images/couple-kebaya-1.jpg'],
    }),
    makeWedding({
      id: 'inv-zhea-andy',
      slug: 'zhea-andy',
      themeId: 'midnight-navy',
      coupleTitle: 'Zhea & Andy',
      eventDateDisplay: 'Minggu, 30 Juli 2028',
      eventIsoDate: '2028-07-30T09:00:00+07:00',
      brideName: 'Zhea Anindya',
      brideParents: 'Bapak Arifin Hakim\n&\nIbu Kartika Sari',
      groomName: 'Andy Kurniawan',
      groomParents: 'Bapak Gunawan Wibowo\n&\nIbu Endah Susanti',
      venueName: 'THE ATRIUM HALL',
      venueAddress: 'Jl. Jenderal Sudirman Kav. 42, Jakarta Selatan',
      mapsUrl: 'https://maps.google.com/?q=Jakarta+Selatan',
      coverSlides: ['/images/couple-kebaya-2.jpg', '/images/couple-dark-luxury.jpg', '/images/couple-rings-detail.jpg'],
    }),
    makeWedding({
      id: 'inv-indah-galih',
      slug: 'indah-galih',
      themeId: 'ivory-editorial',
      coupleTitle: 'Indah & Galih',
      eventDateDisplay: 'Senin, 12 April 2027',
      eventIsoDate: '2027-04-12T09:00:00+07:00',
      brideName: 'Indah Permata',
      brideParents: 'Bapak Wahyu Nugroho\n&\nIbu Rina Marlina',
      groomName: 'Galih Ramadhan',
      groomParents: 'Bapak Eko Prasetyo\n&\nIbu Yuniati',
      venueName: 'GLASS HOUSE STUDIO',
      venueAddress: 'Jl. Kemang Raya No. 18, Jakarta Selatan',
      mapsUrl: 'https://maps.google.com/?q=Kemang+Jakarta',
      coverSlides: ['/images/couple-rings-detail.jpg', '/images/couple-pastel-garden.jpg', '/images/couple-floral-cover.jpg'],
    }),
    makeWedding({
      id: 'inv-salsa-farhan',
      slug: 'salsa-farhan',
      themeId: 'terracotta-boho',
      coupleTitle: 'Salsa & Farhan',
      eventDateDisplay: 'Sabtu, 04 September 2027',
      eventIsoDate: '2027-09-04T09:00:00+07:00',
      brideName: 'Salsabila Putri',
      brideParents: 'Bapak Ridwan Kamiluddin\n&\nIbu Fitria Rahmah',
      groomName: 'Farhan Alfarizi',
      groomParents: 'Bapak Lukman Hakim\n&\nIbu Dewi Anggraini',
      venueName: 'PENDOPO SENJA',
      venueAddress: 'Jl. Kaliurang KM 9, Sleman, DI Yogyakarta',
      mapsUrl: 'https://maps.google.com/?q=Yogyakarta',
      coverSlides: ['/images/couple-kebaya-1.jpg', '/images/couple-rings-detail.jpg', '/images/couple-pastel-garden.jpg'],
    }),
    makeWedding({
      id: 'inv-putri-bagas',
      slug: 'putri-bagas',
      themeId: 'emerald-royal',
      coupleTitle: 'Putri & Bagas',
      eventDateDisplay: 'Minggu, 17 Oktober 2027',
      eventIsoDate: '2027-10-17T09:00:00+07:00',
      brideName: 'Putri Maharani',
      brideParents: 'Bapak H. Iskandar Muda\n&\nIbu Hj. Fatimah Zahra',
      groomName: 'Bagas Mahendra',
      groomParents: 'Bapak H. Ahmad Fauzi\n&\nIbu Hj. Aminah',
      venueName: 'ROYAL EMERALD BALLROOM',
      venueAddress: 'Jl. Ahmad Yani No. 88, Surabaya, Jawa Timur',
      mapsUrl: 'https://maps.google.com/?q=Surabaya',
      coverSlides: darkCoverSlides,
    }),
    makeWedding({
      id: 'inv-dina-reza',
      slug: 'dina-reza',
      themeId: 'mocha-minimalist',
      coupleTitle: 'Dina & Reza',
      eventDateDisplay: 'Sabtu, 06 November 2027',
      eventIsoDate: '2027-11-06T09:00:00+07:00',
      brideName: 'Dina Larasati',
      brideParents: 'Bapak Slamet Riyadi\n&\nIbu Indriani',
      groomName: 'Reza Pahlevi',
      groomParents: 'Bapak Taufik Hidayat\n&\nIbu Ningsih',
      venueName: 'MOCHA COURTYARD VENUE',
      venueAddress: 'Jl. Diponegoro No. 15, Semarang, Jawa Tengah',
      mapsUrl: 'https://maps.google.com/?q=Semarang',
      coverSlides: gardenCoverSlides,
    }),
    makeWedding({
      id: 'inv-lara-kevin',
      slug: 'lara-kevin',
      themeId: 'monochrome-vogue',
      coupleTitle: 'Lara & Kevin',
      eventDateDisplay: 'Sabtu, 18 Desember 2027',
      eventIsoDate: '2027-12-18T15:00:00+07:00',
      brideName: 'Larissa Kirana',
      brideParents: 'Bapak Chandra Wijaya\n&\nIbu Dian Sastro',
      groomName: 'Kevin Prakoso',
      groomParents: 'Bapak Antonius Budi\n&\nIbu Maria Kristina',
      venueName: 'GALLERY NOIR SPACE',
      venueAddress: 'Jl. Senopati No. 72, Jakarta Selatan',
      mapsUrl: 'https://maps.google.com/?q=Senopati+Jakarta',
      coverSlides: ['/images/couple-bw-1.jpg', '/images/couple-bw-2.jpg', '/images/couple-dark-luxury.jpg'],
    }),
    makeWedding({
      id: 'inv-hana-fajar',
      slug: 'hana-fajar',
      themeId: 'animasi-botanical',
      coupleTitle: 'Hana & Fajar',
      eventDateDisplay: 'Minggu, 22 Agustus 2027',
      eventIsoDate: '2027-08-22T09:00:00+07:00',
      brideName: 'Hana Khairunnisa',
      brideParents: 'Bapak Syahrul Gunawan\n&\nIbu Rismawati',
      groomName: 'Fajar Nugraha',
      groomParents: 'Bapak Mulyadi\n&\nIbu Sulastri',
      venueName: 'BOTANICAL CONSERVATORY',
      venueAddress: 'Jl. Raya Lembang No. 55, Bandung Barat',
      mapsUrl: 'https://maps.google.com/?q=Lembang',
      coverSlides: ['/images/animasi-muslim.webp'],
      gallery: [],
      bridePhoto: '/images/animasi-muslim.webp',
      groomPhoto: '/images/animasi-muslim.webp',
    }),
    makeWedding({
      id: 'inv-rani-ilham',
      slug: 'rani-ilham',
      themeId: 'animasi-sparkle',
      coupleTitle: 'Rani & Ilham',
      eventDateDisplay: 'Sabtu, 11 September 2027',
      eventIsoDate: '2027-09-11T18:30:00+07:00',
      brideName: 'Rani Puspitasari',
      brideParents: 'Bapak Rahmat Hidayat\n&\nIbu Nurjanah',
      groomName: 'Ilham Saputra',
      groomParents: 'Bapak Junaidi\n&\nIbu Marni',
      venueName: 'STARLIGHT HALL',
      venueAddress: 'Jl. Metro Tanjung Bunga, Makassar',
      mapsUrl: 'https://maps.google.com/?q=Tanjung+Bunga+Makassar',
      coverSlides: ['/images/animasi-formal.webp'],
      gallery: [],
      bridePhoto: '/images/animasi-formal.webp',
      groomPhoto: '/images/animasi-formal.webp',
    }),
    makeWedding({
      id: 'inv-tiara-yoga',
      slug: 'tiara-yoga',
      themeId: 'animasi-clouds',
      coupleTitle: 'Tiara & Yoga',
      eventDateDisplay: 'Minggu, 24 Oktober 2027',
      eventIsoDate: '2027-10-24T09:00:00+07:00',
      brideName: 'Tiara Safitri',
      brideParents: 'Bapak Heri Susanto\n&\nIbu Wulandari',
      groomName: 'Yoga Pratama',
      groomParents: 'Bapak Suharjo\n&\nIbu Sumarni',
      venueName: 'SKY GARDEN TERRACE',
      venueAddress: 'Jl. Raya Ubud No. 12, Gianyar, Bali',
      mapsUrl: 'https://maps.google.com/?q=Ubud+Bali',
      coverSlides: ['/images/animasi-jawa.webp'],
      gallery: [],
      bridePhoto: '/images/animasi-jawa.webp',
      groomPhoto: '/images/animasi-jawa.webp',
    }),
    makeWedding({
      id: 'inv-demo-bugis-makassar',
      slug: 'demo-bugis-makassar',
      themeId: 'animasi-bugis',
      coupleTitle: 'Dinda & Arman',
      eventDateDisplay: 'Minggu, 24 Oktober 2027',
      eventIsoDate: '2027-10-24T09:00:00+08:00',
      brideName: 'Dinda Amalia',
      brideParents: 'Bapak Heri Susanto\n&\nIbu Wulandari',
      groomName: 'Arman Akbar',
      groomParents: 'Bapak Suharjo\n&\nIbu Sumarni',
      venueName: 'BALAIRUNG MAKASSAR',
      venueAddress: 'Jl. Penghibur, Makassar',
      mapsUrl: 'https://maps.google.com/?q=Makassar',
      akadTime: 'Pukul 09.00 WITA',
      resepsiTime: 'Pukul 11.00 WITA',
      coverSlides: ['/images/animasi-bugis.webp'],
      gallery: [],
      bridePhoto: '/images/animasi-bugis.webp',
      groomPhoto: '/images/animasi-bugis.webp',
    }),
    makeWedding({
      id: 'inv-demo-blooming-botanical',
      slug: 'demo-blooming-botanical',
      themeId: 'animasi-blooming-botanical',
      coupleTitle: 'Hana & Fajar',
      eventDateDisplay: 'Minggu, 22 Agustus 2027',
      eventIsoDate: '2027-08-22T09:00:00+07:00',
      brideName: 'Hana Khairunnisa',
      brideParents: 'Bapak Syahrul Gunawan\n&\nIbu Rismawati',
      groomName: 'Fajar Nugraha',
      groomParents: 'Bapak Mulyadi\n&\nIbu Sulastri',
      venueName: 'BOTANICAL CONSERVATORY',
      venueAddress: 'Jl. Raya Lembang No. 55, Bandung Barat',
      mapsUrl: 'https://maps.google.com/?q=Lembang',
      coverSlides: gardenCoverSlides,
      bridePhoto: '/images/couple-pastel-garden.jpg',
      groomPhoto: '/images/couple-pastel-garden.jpg',
    }),
    makeWedding({
      id: 'inv-demo-golden-sparkle',
      slug: 'demo-golden-sparkle',
      themeId: 'animasi-golden-sparkle',
      coupleTitle: 'Rani & Ilham',
      eventDateDisplay: 'Sabtu, 11 September 2027',
      eventIsoDate: '2027-09-11T18:30:00+07:00',
      brideName: 'Rani Puspitasari',
      brideParents: 'Bapak Rahmat Hidayat\n&\nIbu Nurjanah',
      groomName: 'Ilham Saputra',
      groomParents: 'Bapak Junaidi\n&\nIbu Marni',
      venueName: 'STARLIGHT HALL',
      venueAddress: 'Jl. Metro Tanjung Bunga, Makassar',
      mapsUrl: 'https://maps.google.com/?q=Tanjung+Bunga+Makassar',
      coverSlides: darkCoverSlides,
      bridePhoto: '/images/couple-dark-luxury.jpg',
      groomPhoto: '/images/couple-dark-luxury.jpg',
    }),
    makeWedding({
      id: 'inv-demo-pastel-clouds',
      slug: 'demo-pastel-clouds',
      themeId: 'animasi-pastel-clouds',
      coupleTitle: 'Tiara & Yoga',
      eventDateDisplay: 'Minggu, 24 Oktober 2027',
      eventIsoDate: '2027-10-24T09:00:00+07:00',
      brideName: 'Tiara Safitri',
      brideParents: 'Bapak Heri Susanto\n&\nIbu Wulandari',
      groomName: 'Yoga Pratama',
      groomParents: 'Bapak Suharjo\n&\nIbu Sumarni',
      venueName: 'SKY GARDEN TERRACE',
      venueAddress: 'Jl. Raya Ubud No. 12, Gianyar, Bali',
      mapsUrl: 'https://maps.google.com/?q=Ubud+Bali',
      coverSlides: ['/images/couple-floral-cover.jpg', '/images/couple-pastel-garden.jpg', '/images/couple-rings-detail.jpg'],
    }),
    {
      id: 'inv-indah-birthday',
      slug: 'indah-birthday',
      themeId: 'birthday-blush',
      eventType: 'birthday',
      isDemo: true,
      coverSubtitleTop: 'Happy Birthday',
      coverSubtitleTagline: 'You are warmly invited to celebrate a sweet milestone',
      coupleTitle: 'Indah Loriana',
      eventDateDisplay: 'Sabtu, 01 Desember 2027',
      eventIsoDate: '2027-12-01T18:00:00+07:00',
      introHeading: 'Birthday Star',
      introQuote:
        '"Bersyukur atas setiap langkah, tawa, dan kenangan indah. Mari rayakan pertambahan usia bersama orang-orang tersayang!"',
      person1: {
        name: 'Indah Loriana',
        roleLabel: 'Turning 21 Years Old',
        parents: 'Putri dari Bapak Arman & Ibu Nadia\nDresscode: Soft Pink / White',
        instagram: 'indahloriana',
        photo: '/images/couple-bride-oval.jpg',
      },
      person2: null,
      eventIntroText:
        'Kehadiran dan doa hangat dari teman-teman serta keluarga akan membuat perayaan ulang tahun ini semakin berkesan.',
      events: [
        {
          title: 'Birthday Dinner & Party',
          date: 'Sabtu, 01 Desember 2027',
          time: 'Pukul 18.00 WIB - Selesai',
          venueName: 'LA ROSE CAFÉ & LOUNGE',
          address: 'Jl. Bunga Melati No. 14, Kota Makassar',
          mapsUrl: 'https://maps.google.com/?q=Makassar',
        },
      ],
      coverSlides: ['/images/theme-birthday-blush.jpg'],
      gallery: ['/images/couple-bride-oval.jpg', '/images/couple-floral-cover.jpg', '/images/couple-kebaya-1.jpg', '/images/couple-kebaya-2.jpg'],
      verseText:
        '"Semoga di usia yang baru senantiasa dilimpahkan kesehatan, kebahagiaan, keberkahan, dan segala impian terbaik dapat terwujud."',
      verseRef: 'Sweet Celebration Wishes',
      closingBody:
        'Merupakan suatu kebahagiaan apabila {guestName} berkenan hadir meramaikan acara ulang tahun kami. Sampai bertemu di pesta!',
      closingSignOff: 'With Love,',
      musicUrl: '',
      musicPreset: 'music-box',
      enableGift: false,
      gifts: [],
      createdAt: daysAgo(6),
      updatedAt: daysAgo(1),
    },
    {
      id: 'inv-keisha-sweet17',
      slug: 'keisha-sweet17',
      themeId: 'birthday-gold',
      eventType: 'birthday',
      isDemo: true,
      coverSubtitleTop: 'Sweet Seventeen',
      coverSubtitleTagline: 'Join us for an unforgettable golden evening',
      coupleTitle: 'Keisha Aurelia',
      eventDateDisplay: 'Minggu, 15 Agustus 2027',
      eventIsoDate: '2027-08-15T18:30:00+07:00',
      introHeading: 'Sweet 17th Celebration',
      introQuote:
        '"Tujuh belas tahun penuh cerita, tawa, dan impian. Mari merayakan babak baru ini bersama!"',
      person1: {
        name: 'Keisha Aurelia',
        roleLabel: 'Sweet 17th Birthday',
        parents: 'Dresscode: Champagne Gold / Ivory\nOpen Photobooth by Momenta!',
        instagram: 'keishaaurelia',
        photo: '/images/couple-bride-oval.jpg',
      },
      person2: null,
      eventIntroText:
        'Ayo datang, berfoto seru di Momenta Photobooth, dan nikmati malam spesial bersama!',
      events: [
        {
          title: 'Sweet 17th Gala Party',
          date: 'Minggu, 15 Agustus 2027',
          time: 'Pukul 18.30 WIB - 21.30 WIB',
          venueName: 'GOLDEN HALL BALLROOM',
          address: 'Jl. Boulevard Raya No. 99, Jakarta Utara',
          mapsUrl: 'https://maps.google.com/?q=Kelapa+Gading',
        },
      ],
      coverSlides: ['/images/theme-birthday-gold.jpg'],
      gallery: ['/images/couple-bride-oval.jpg', '/images/couple-floral-cover.jpg', '/images/couple-kebaya-1.jpg', '/images/couple-kebaya-2.jpg'],
      verseText:
        '"Every year is a gift, and turning seventeen is a sparkling milestone worth celebrating with the people who matter most."',
      verseRef: 'Keisha’s 17th Chapter',
      closingBody:
        'Terima kasih atas doa terbaiknya. Kami tunggu kehadiran {guestName} untuk merayakan malam penuh kebahagiaan ini!',
      closingSignOff: 'See You There,',
      musicUrl: '',
      musicPreset: 'music-box',
      enableGift: false,
      gifts: [],
      createdAt: daysAgo(5),
      updatedAt: daysAgo(1),
    },
    {
      id: 'inv-rayyan-khitan',
      slug: 'rayyan-khitan',
      themeId: 'khitan-sky',
      eventType: 'khitan',
      isDemo: true,
      coverSubtitleTop: 'Walimatul Khitan',
      coverSubtitleTagline: 'Dengan memohon rahmat & ridho Allah SWT',
      coupleTitle: 'M. Rayyan Al-Fatih',
      eventDateDisplay: 'Minggu, 11 Juli 2027',
      eventIsoDate: '2027-07-11T09:00:00+07:00',
      introHeading: 'Tasyakuran Khitanan',
      introQuote:
        '"Ya Allah, jadikanlah putra kami anak yang sholeh, berbakti kepada orang tua, cerdas, serta berguna bagi agama, nusa, dan bangsa."',
      person1: {
        name: 'Muhammad Rayyan Al-Fatih',
        roleLabel: 'Putra Tercinta dari Keluarga',
        parents: 'Bapak Fadhil Ramadhan\n&\nIbu Aisyah Humaira',
        instagram: '',
        photo: '/images/couple-groom-oval.jpg',
      },
      person2: null,
      eventIntroText:
        'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.',
      events: [
        {
          title: 'Tasyakuran & Doa Bersama',
          date: 'Minggu, 11 Juli 2027',
          time: 'Pukul 09.00 WIB - 14.00 WIB',
          venueName: 'KEDIAMAN KELUARGA',
          address: 'Perumahan Griya Asri Blok C No. 12, Kec. Tomoni, Kab. Luwu Timur',
          mapsUrl: 'https://maps.google.com/?q=Luwu+Timur',
        },
      ],
      coverSlides: ['/images/theme-khitan-sky.jpg'],
      gallery: ['/images/couple-kebaya-1.jpg', '/images/couple-kebaya-2.jpg', '/images/couple-floral-cover.jpg', '/images/couple-bw-1.jpg'],
      verseText:
        '"Ya Tuhan kami, anugerahkanlah kepada kami pasangan kami dan keturunan kami sebagai penyenang hati kami, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa."',
      verseRef: 'Q.S. Al-Furqan: 74',
      closingBody:
        'Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i {guestName} untuk putra kami, kami sekeluarga mengucapkan jazakumullahu khairan katsiran.',
      closingSignOff: 'Wassalamu’alaikum Wr. Wb.',
      musicUrl: '',
      musicPreset: 'soft-serenade',
      enableGift: false,
      gifts: [],
      createdAt: daysAgo(4),
      updatedAt: daysAgo(1),
    },
    {
      id: 'inv-arsyila-aqiqah',
      slug: 'arsyila-aqiqah',
      themeId: 'khitan-olive',
      eventType: 'aqiqah',
      isDemo: true,
      coverSubtitleTop: 'Tasyakuran Aqiqah',
      coverSubtitleTagline: 'Alhamdulillah telah lahir putri tercinta kami',
      coupleTitle: 'Arsyila Zahra',
      eventDateDisplay: 'Sabtu, 28 Agustus 2027',
      eventIsoDate: '2027-08-28T10:00:00+07:00',
      introHeading: 'Tasyakuran Aqiqah',
      introQuote:
        '"Semoga ananda tumbuh menjadi anak yang sholehah, sehat wal afiat, berakhlak mulia, dan membawa keberkahan bagi keluarga."',
      person1: {
        name: 'Arsyila Zahra Ramadhani',
        roleLabel: 'Putri Tercinta dari Keluarga',
        parents: 'Bapak Arif Hidayat\n&\nIbu Khadijah Nur',
        instagram: '',
        photo: '/images/couple-bride-oval.jpg',
      },
      person2: null,
      eventIntroText:
        'Kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara Tasyakuran Aqiqah putri tercinta kami.',
      events: [
        {
          title: 'Doa & Ramah Tamah Aqiqah',
          date: 'Sabtu, 28 Agustus 2027',
          time: 'Pukul 10.00 WIB - 15.00 WIB',
          venueName: 'KEDIAMAN KELUARGA',
          address: 'Jl. Anggrek Putih No. 7, Kota Palopo, Sulawesi Selatan',
          mapsUrl: 'https://maps.google.com/?q=Palopo',
        },
      ],
      coverSlides: ['/images/couple-floral-cover.jpg'],
      gallery: ['/images/couple-floral-cover.jpg', '/images/couple-kebaya-1.jpg', '/images/couple-kebaya-2.jpg', '/images/couple-bw-2.jpg'],
      verseText:
        '"Setiap anak tergadai dengan aqiqahnya, disembelihkan untuknya pada hari ketujuh, dicukur rambutnya, dan diberi nama."',
      verseRef: 'H.R. Abu Dawud & Tirmidzi',
      closingBody:
        'Atas kehadiran dan doa terbaik Bapak/Ibu/Saudara/i {guestName}, kami ucapkan banyak terima kasih.',
      closingSignOff: 'Wassalamu’alaikum Wr. Wb.',
      musicUrl: '',
      musicPreset: 'soft-serenade',
      enableGift: false,
      gifts: [],
      createdAt: daysAgo(3),
      updatedAt: daysAgo(1),
    },
  ];

  const rsvps: RsvpEntry[] = [
    {
      id: 'rsvp-1',
      invitationSlug: 'nadia-rafi',
      name: 'Nini Erwalny',
      attendance: 'Tidak Hadir',
      message: 'Dilancarkannn yaa niatt baikknyaa sakina mawada warohma aminnnn allahummabarikk ❤️🥰',
      createdAt: daysAgo(1, 2),
    },
    {
      id: 'rsvp-2',
      invitationSlug: 'nadia-rafi',
      name: 'Bapak Hendri & Keluarga',
      attendance: 'Hadir',
      message: 'Barakallahu lakuma wa baraka alaikuma. InsyaAllah kami sekeluarga hadir tepat waktu!',
      createdAt: daysAgo(2, 4),
    },
    {
      id: 'rsvp-3',
      invitationSlug: 'nadia-rafi',
      name: 'Ibu Ciara',
      attendance: 'Hadir',
      message: 'Selamat menempuh hidup baru sahabatku! Semoga selalu bahagia dan langgeng sampai kakek nenek 💕😘',
      createdAt: daysAgo(3, 1),
    },
    {
      id: 'rsvp-4',
      invitationSlug: 'nadia-rafi',
      name: 'Raka Pratama',
      attendance: 'Hadir',
      message: 'MasyaAllah akhirnya hari bahagia tiba juga. Lancar sampai hari H bro & sist!',
      createdAt: daysAgo(4, 6),
    },
    {
      id: 'rsvp-5',
      invitationSlug: 'nadia-rafi',
      name: 'Siti Rahma',
      attendance: 'Hadir',
      message: 'Semoga menjadi keluarga sakinah mawaddah warahmah. Tidak sabar foto bareng di Momenta Photobooth nanti!',
      createdAt: daysAgo(5, 3),
    },
    {
      id: 'rsvp-6',
      invitationSlug: 'alya-dimas',
      name: 'Farida & Suami',
      attendance: 'Hadir',
      message: 'Selamat berbahagia Alya & Dimas! Semoga dilancarkan seluruh rangkaian acaranya.',
      createdAt: daysAgo(1, 5),
    },
    {
      id: 'rsvp-7',
      invitationSlug: 'indah-birthday',
      name: 'Dinda & Besties',
      attendance: 'Hadir',
      message: 'Happy birthday Indah! Pasti dateng dong, udah siapin outfit soft pink nih 🎀✨',
      createdAt: daysAgo(1, 1),
    },
    {
      id: 'rsvp-8',
      invitationSlug: 'rayyan-khitan',
      name: 'Ustadz Hasan',
      attendance: 'Hadir',
      message: 'Semoga ananda Rayyan menjadi anak yang sholeh, pintar, dan berbakti kepada kedua orang tua. Aamiin.',
      createdAt: daysAgo(1, 3),
    },
  ];

  return {
    settings: defaultSettings,
    catalog,
    invitations,
    rsvps,
    orders: [],
  };
}

function normalizeStore(parsed: Partial<StaticStoreData>): StaticStoreData {
  const seed = createSeedStore();
  const baseSettings = {
    ...seed.settings,
    ...(parsed.settings || {}),
  };
  if (typeof baseSettings.basePrice !== 'number' || Number.isNaN(baseSettings.basePrice)) {
    baseSettings.basePrice = DEFAULT_BASE_PRICE;
  }
  if (
    !baseSettings.whatsappNumber ||
    baseSettings.whatsappNumber === '6281234567890' ||
    baseSettings.whatsappNumber === '62882005581746'
  ) {
    baseSettings.whatsappNumber = '6285708561320';
  }
  if (!Array.isArray(baseSettings.addons) || baseSettings.addons.length === 0) {
    baseSettings.addons = DEFAULT_ADDONS;
  } else {
    baseSettings.addons = baseSettings.addons.map((a) => {
      const def = DEFAULT_ADDONS.find((d) => d.id === a.id);
      if (def && a.description?.includes('di dalam undangan')) {
        return { ...a, description: def.description };
      }
      return a;
    });
  }
  if (!Array.isArray(baseSettings.paymentAccounts) || baseSettings.paymentAccounts.length === 0) {
    baseSettings.paymentAccounts = DEFAULT_PAYMENT_ACCOUNTS;
  }
  if (
    !baseSettings.guestTutorialVideoUrl ||
    baseSettings.guestTutorialVideoUrl.includes('X-0VAbE44tI')
  ) {
    baseSettings.guestTutorialVideoUrl =
      'https://drive.google.com/file/d/1lhkm-iZ0K9Ln0ZjzLLAHEdRIytExQPVe/view?usp=drivesdk';
  }

  return {
    settings: baseSettings,
    catalog:
      Array.isArray(parsed.catalog) && parsed.catalog.length > 0 ? parsed.catalog : seed.catalog,
    invitations:
      Array.isArray(parsed.invitations) && parsed.invitations.length > 0
        ? parsed.invitations
        : seed.invitations,
    rsvps: Array.isArray(parsed.rsvps) ? parsed.rsvps : seed.rsvps,
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
  };
}

/**
 * Rescues any user-created invitations, orders, RSVPs, and customized brand settings
 * stored under older versioned localStorage keys (v1..v4) so data is never lost on upgrades.
 */
function rescueLegacyStores(seed: StaticStoreData): StaticStoreData {
  const merged: StaticStoreData = {
    settings: { ...seed.settings },
    catalog: [...seed.catalog],
    invitations: [...seed.invitations],
    rsvps: [...seed.rsvps],
    orders: [...seed.orders],
  };

  const existingInvSlugs = new Set(merged.invitations.map((i) => i.slug));
  const existingOrderIds = new Set(merged.orders.map((o) => o.id));
  const existingRsvpIds = new Set(merged.rsvps.map((r) => r.id));
  let rescuedSettings = false;

  for (const legacyKey of LEGACY_STORAGE_KEYS) {
    try {
      const raw = window.localStorage.getItem(legacyKey);
      if (!raw) continue;
      const old = JSON.parse(raw) as Partial<StaticStoreData>;
      if (!old) continue;

      // Rescue user-edited brand settings from the newest legacy store
      if (!rescuedSettings && old.settings) {
        if (old.settings.whatsappNumber && old.settings.whatsappNumber !== '6281234567890') {
          merged.settings.whatsappNumber = old.settings.whatsappNumber;
        }
        if (old.settings.instagramHandle) {
          merged.settings.instagramHandle = old.settings.instagramHandle;
        }
        if (old.settings.brandName) {
          merged.settings.brandName = old.settings.brandName;
        }
        if (old.settings.shortName) {
          merged.settings.shortName = old.settings.shortName;
        }
        if (
          Array.isArray(old.settings.paymentAccounts) &&
          old.settings.paymentAccounts.length > 0
        ) {
          merged.settings.paymentAccounts = old.settings.paymentAccounts;
        }
        rescuedSettings = true;
      }

      // Rescue ALL client (non-demo) invitations & custom invitations
      if (Array.isArray(old.invitations)) {
        for (const inv of old.invitations) {
          if (!inv?.slug) continue;
          if (!existingInvSlugs.has(inv.slug)) {
            merged.invitations.unshift(inv);
            existingInvSlugs.add(inv.slug);
          } else if (!inv.isDemo) {
            const idx = merged.invitations.findIndex((i) => i.slug === inv.slug);
            if (idx !== -1) merged.invitations[idx] = inv;
          }
        }
      }

      // Rescue ALL orders
      if (Array.isArray(old.orders)) {
        for (const ord of old.orders) {
          if (ord?.id && !existingOrderIds.has(ord.id)) {
            merged.orders.push(ord);
            existingOrderIds.add(ord.id);
          }
        }
      }

      // Rescue ALL custom RSVPs
      if (Array.isArray(old.rsvps)) {
        for (const r of old.rsvps) {
          if (r?.id && !existingRsvpIds.has(r.id)) {
            merged.rsvps.unshift(r);
            existingRsvpIds.add(r.id);
          }
        }
      }
    } catch {
      // ignore corrupted legacy key
    }
  }

  return merged;
}

export function readStaticStore(): StaticStoreData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StaticStoreData>;
      if (parsed && Array.isArray(parsed.invitations) && Array.isArray(parsed.catalog)) {
        return normalizeStore(parsed);
      }
    }
  } catch {
    // ignore storage parse errors
  }

  const seed = createSeedStore();
  const migrated = rescueLegacyStores(seed);
  try {
    writeStaticStore(migrated);
  } catch {
    // best-effort initial persistence
  }
  return migrated;
}

export function writeStaticStore(data: StaticStoreData): void {
  const serialized = JSON.stringify(data);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Free up space from old legacy version keys and retry once
    for (const legacyKey of LEGACY_STORAGE_KEYS) {
      try {
        window.localStorage.removeItem(legacyKey);
      } catch {
        // ignore
      }
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      throw new Error(
        'Penyimpanan browser penuh! Gunakan ukuran foto lebih kecil atau hubungi admin untuk mengaktifkan Cloud Database (Supabase).'
      );
    }
  }
}

export function exportStaticStoreBackup(): string {
  const store = readStaticStore();
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'momenta-photobooth',
      version: 1,
      data: store,
    },
    null,
    2
  );
}

export function importStaticStoreBackup(jsonText: string): {
  importedInvitations: number;
  importedOrders: number;
  importedRsvps: number;
} {
  const parsed = JSON.parse(jsonText);
  const incoming: Partial<StaticStoreData> = parsed?.data || parsed;
  if (!incoming || !Array.isArray(incoming.invitations)) {
    throw new Error('Format file backup tidak valid.');
  }

  const current = readStaticStore();
  const invMap = new Map(current.invitations.map((i) => [i.slug, i]));
  let importedInvitations = 0;

  for (const inv of incoming.invitations) {
    if (!inv?.slug) continue;
    if (!inv.isDemo || !invMap.has(inv.slug)) {
      invMap.set(inv.slug, inv);
      importedInvitations += 1;
    }
  }

  const orderMap = new Map(current.orders.map((o) => [o.id, o]));
  let importedOrders = 0;
  for (const ord of incoming.orders || []) {
    if (ord?.id) {
      orderMap.set(ord.id, ord);
      importedOrders += 1;
    }
  }

  const rsvpMap = new Map(current.rsvps.map((r) => [r.id, r]));
  let importedRsvps = 0;
  for (const r of incoming.rsvps || []) {
    if (r?.id) {
      rsvpMap.set(r.id, r);
      importedRsvps += 1;
    }
  }

  const nextStore: StaticStoreData = {
    settings: incoming.settings ? { ...current.settings, ...incoming.settings } : current.settings,
    catalog: current.catalog,
    invitations: Array.from(invMap.values()),
    orders: Array.from(orderMap.values()),
    rsvps: Array.from(rsvpMap.values()),
  };

  writeStaticStore(nextStore);
  return { importedInvitations, importedOrders, importedRsvps };
}

export function slugifyClient(input: string): string {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
