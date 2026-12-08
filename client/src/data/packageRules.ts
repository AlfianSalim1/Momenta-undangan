import type { PackageTier } from '../types';

export interface PackageCapabilities {
  tier: PackageTier;
  allowAnimasiThemes: boolean;
  allowGallery: boolean;
  maxGalleryPhotos: number;
  allowGift: boolean;
  allowInstagram: boolean;
  allowCalendar: boolean;
  allowCustomMusic: boolean;
  allowLoveStory: boolean;
  allowCsvExport: boolean;
  revisionsLabel: string;
}

export const PACKAGE_CAPABILITIES: Record<PackageTier, PackageCapabilities> = {
  silver: {
    tier: 'silver',
    allowAnimasiThemes: false,
    allowGallery: false,
    maxGalleryPhotos: 2,
    allowGift: false,
    allowInstagram: false,
    allowCalendar: false,
    allowCustomMusic: false,
    allowLoveStory: false,
    allowCsvExport: false,
    revisionsLabel: 'Revisi 1x',
  },
  gold: {
    tier: 'gold',
    allowAnimasiThemes: true,
    allowGallery: true,
    maxGalleryPhotos: 8,
    allowGift: true,
    allowInstagram: true,
    allowCalendar: true,
    allowCustomMusic: true,
    allowLoveStory: false,
    allowCsvExport: false,
    revisionsLabel: 'Revisi hingga 3x',
  },
  platinum: {
    tier: 'platinum',
    allowAnimasiThemes: true,
    allowGallery: true,
    maxGalleryPhotos: 20,
    allowGift: true,
    allowInstagram: true,
    allowCalendar: true,
    allowCustomMusic: true,
    allowLoveStory: true,
    allowCsvExport: true,
    revisionsLabel: 'Express & Revisi Sepuasnya',
  },
};

export function normalizePackageTier(id?: string | null): PackageTier {
  if (id === 'silver' || id === 'gold' || id === 'platinum') return id;
  return 'gold';
}

export function getPackageCapabilities(id?: string | null): PackageCapabilities {
  return PACKAGE_CAPABILITIES[normalizePackageTier(id)];
}

export const DEFAULT_LOVE_STORY = [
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
