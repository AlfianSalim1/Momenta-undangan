export interface PricingPackage {
  id: string;
  name: string;
  price: number;
  badge?: string;
  duration: string;
  features: string[];
}

export interface PaymentAccount {
  bank: string;
  accountNumber: string;
  accountHolder: string;
}

export interface BrandSettings {
  brandName: string;
  shortName: string;
  catalogHeading: string;
  catalogSubtitle: string;
  whatsappNumber: string;
  instagramHandle: string;
  whatsappOrderTemplate: string;
  guestShareTemplate: string;
  packages: PricingPackage[];
  paymentAccounts: PaymentAccount[];
}

export interface CatalogPreview {
  coupleTitle: string;
  coverSubtitleTop: string;
  coverSubtitleTagline: string;
  eventDateDisplay: string;
  coverImage: string;
  eventType: 'wedding' | 'birthday' | 'khitan' | 'aqiqah';
}

export interface CatalogItem {
  id: string;
  label: string;
  subtitle: string;
  category: 'wedding' | 'animasi' | 'non-wedding';
  subcategory: string;
  themeId: string;
  demoSlug: string;
  isNew: boolean;
  featured: boolean;
  visible: boolean;
  order: number;
  preview: CatalogPreview | null;
}

export interface PersonProfile {
  name: string;
  roleLabel: string;
  parents: string;
  instagram: string;
  photo: string;
}

export interface EventItem {
  title: string;
  date: string;
  time: string;
  venueName: string;
  address: string;
  mapsUrl: string;
}

export interface GiftAccount {
  bank: string;
  accountNumber: string;
  accountHolder: string;
}

export interface LoveStoryItem {
  year: string;
  title: string;
  story: string;
}

export type PackageTier = 'silver' | 'gold' | 'platinum';

export interface RsvpStats {
  total: number;
  hadir: number;
  tidakHadir: number;
}

export interface InvitationData {
  id: string;
  slug: string;
  themeId: string;
  packageTier?: PackageTier;
  eventType: 'wedding' | 'birthday' | 'khitan' | 'aqiqah';
  isDemo: boolean;
  coverSubtitleTop: string;
  coverSubtitleTagline: string;
  coupleTitle: string;
  eventDateDisplay: string;
  eventIsoDate: string;
  introHeading: string;
  introQuote: string;
  person1: PersonProfile;
  person2: PersonProfile | null;
  eventIntroText: string;
  events: EventItem[];
  coverSlides: string[];
  gallery: string[];
  showGallery?: boolean;
  showInstagram?: boolean;
  showCalendar?: boolean;
  enableLoveStory?: boolean;
  loveStory?: LoveStoryItem[];
  verseText: string;
  verseRef: string;
  closingBody: string;
  closingSignOff: string;
  musicUrl: string;
  musicPreset: 'romantic-piano' | 'music-box' | 'soft-serenade';
  enableGift: boolean;
  gifts: GiftAccount[];
  createdAt: string;
  updatedAt: string;
  rsvpStats?: RsvpStats;
}

export interface RsvpEntry {
  id: string;
  invitationSlug: string;
  name: string;
  attendance: 'Hadir' | 'Tidak Hadir';
  message: string;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  customerName: string;
  customerWhatsapp: string;
  themeId: string;
  themeName: string;
  packageId: string;
  packageName: string;
  totalPrice: number;
  selectedBank: string;
  notes: string;
  status: 'Menunggu Pembayaran' | 'Lunas' | 'Selesai';
  invitationSlug: string;
  invitationDraft: Partial<InvitationData>;
  createdAt: string;
}
