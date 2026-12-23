import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  Check,
  Crown,
  ExternalLink,
  Eye,
  Film,
  FolderUp,
  Instagram,
  Layers,
  Lock,
  MessageCircle,
  Play,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { api } from '../utils/api';
import type { BrandSettings, CatalogItem } from '../types';
import { MomentaLogo } from '../components/MomentaLogo';
import { PhoneMockup } from '../components/PhoneMockup';
import {
  buildAddonSpecialWaUrl,
  buildOrderPageUrl,
  DEFAULT_ADMIN_WA_DISPLAY,
  formatRupiah,
  getAddonExampleRoute,
  getAddonExplanationVideoUrl,
  resolveAdminWaNumber,
  toEmbedVideoUrl,
} from '../utils/orderSync';
import { getThemePreset } from '../data/themePresets';

type CategoryTab = 'wedding' | 'animasi' | 'non-wedding';

const CATEGORY_TABS: { key: CategoryTab; label: string; title: string; desc: string }[] = [
  {
    key: 'wedding',
    label: 'Wedding',
    title: 'Koleksi Tema Pernikahan',
    desc: 'Desain formal, anggun, dan responsif untuk momen akad & resepsi Anda.',
  },
  {
    key: 'animasi',
    label: 'Animasi',
    title: 'Undangan Animasi',
    desc: 'Pilih ilustrasi kartun tanpa foto pribadi atau gunakan foto kalian sendiri.',
  },
  {
    key: 'non-wedding',
    label: 'Non Wedding',
    title: 'Koleksi Acara Spesial',
    desc: 'Pilihan elegan untuk perayaan Ulang Tahun, Walimatul Khitan, dan Aqiqah.',
  },
];

const INCLUDED_CORE_FEATURES = [
  'Bebas Pilih Semua 20 Tema (Wedding, Animasi & Non Wedding)',
  'Unlimited Nama Tamu Personal (?to=Nama+Tamu)',
  'Profil Mempelai + Orang Tua + Link Instagram',
  'Hitung Mundur Live, Jadwal Acara, Google Maps & Google Calendar',
  'Galeri Foto HD + Lightbox Layar Penuh',
  'Musik Latar Otomatis / Request Lagu MP3',
  'Amplop Digital (Salin No. Rekening) & RSVP Buku Ucapan',
  'Akses Portal Generator Link Tamu (+ Video Tutorial) & Rekap RSVP Khusus Klien',
];

export const CatalogPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<CategoryTab>('wedding');
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [videoModal, setVideoModal] = useState<{ url: string; title: string } | null>(null);

  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'instant'});
    document.title = 'Katalog Undangan Digital — Momenta Photobooth';
    api
      .getCatalog()
      .then((res) => {
        setSettings(res.settings);
        setItems(res.items.filter((i) => i.visible));
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const currentTabMeta = CATEGORY_TABS.find((t) => t.key === activeTab)!;
  const basePrice = settings?.basePrice ?? 100000;

  const visibleItems = useMemo(
    () => items.filter((item) => item.category === activeTab),
    [items, activeTab]
  );

  const featuredWedding = useMemo(
    () =>
      activeTab === 'wedding'
        ? visibleItems.find((i) => i.featured) || visibleItems[0]
        : null,
    [activeTab, visibleItems]
  );

  const restWedding = useMemo(
    () =>
      activeTab === 'wedding'
        ? visibleItems.filter((i) => i.id !== featuredWedding?.id)
        : [],
    [activeTab, visibleItems, featuredWedding]
  );

  const birthdayItems = useMemo(
    () => visibleItems.filter((i) => i.subcategory === 'Birthday'),
    [visibleItems]
  );

  const khitanItems = useMemo(
    () => visibleItems.filter((i) => i.subcategory === 'Khitan & Aqiqah'),
    [visibleItems]
  );

  const renderFormalDivider = (label?: string) => (
    <div className="my-5 flex items-center justify-center gap-4">
      <span className="h-[1px] w-16 bg-gradient-to-r from-transparent to-[#C9A96E] sm:w-28" />
      <span className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A7B48]">
        {label || '✦'}
      </span>
      <span className="h-[1px] w-16 bg-gradient-to-l from-transparent to-[#C9A96E] sm:w-28" />
    </div>
  );

  const renderAddonIcon = (id: string) => {
    if (id === 'virtual-photobooth') return <Camera className="h-5 w-5 text-[#D9BC84]" />;
    if (id === 'guest-drive') return <FolderUp className="h-5 w-5 text-[#D9BC84]" />;
    return <Film className="h-5 w-5 text-[#D9BC84]" />;
  };

  const renderCard = (item: CatalogItem) => {
    const preset = getThemePreset(item.themeId);
    return (
      <article
        key={item.id}
        className="group flex flex-col items-center rounded-2xl border border-[#E7E0D3] bg-white px-3.5 pb-5 pt-5 text-center shadow-[0_12px_32px_-20px_rgba(30,36,33,0.22)] transition-all duration-300 hover:border-[#C9A96E] hover:shadow-[0_18px_38px_-18px_rgba(30,36,33,0.28)] sm:px-6 sm:pb-6 sm:pt-7"
      >
        <PhoneMockup
          item={item}
          onClick={() => navigate(`/u/${item.demoSlug}`)}
        />

        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          {item.isNew && (
            <span className="font-jakarta inline-flex items-center gap-1 rounded-full border border-[#C9A96E]/60 bg-[#FAF6EE] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E6F3A]">
              <Sparkles className="h-2.5 w-2.5" />
              Terbaru
            </span>
          )}
          <span className="font-jakarta inline-flex items-center rounded-full bg-[#F4F0E8] px-2.5 py-0.5 text-[10px] font-medium text-[#5A5F5B]">
            {preset.styleBadge}
          </span>
        </div>

        <h3 className="font-cormorant mt-2 text-[24px] font-bold leading-tight text-[#1E2421] sm:text-[28px]">
          {preset.illustration ? preset.name : item.subtitle}
        </h3>
        <p className="font-jakarta mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#7A7E7B]">
          {item.label} • {formatRupiah(basePrice)}
        </p>

        <div className="mt-4 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
          <Link
            to={`/u/${item.demoSlug}`}
            className="font-jakarta inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D4CCB8] bg-[#FAF8F4] px-3 py-2.5 text-[12px] font-semibold text-[#1E2421] transition hover:border-[#1E2421] hover:bg-white"
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            Lihat Contoh
          </Link>
          <Link
            to={buildOrderPageUrl(item.themeId)}
            className="font-jakarta inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1E2421] px-3 py-2.5 text-[12px] font-semibold text-[#F6EFE2] shadow-sm transition hover:bg-[#2F3934]"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-[#D9BC84]" />
            Pesan Tema
          </Link>
        </div>
      </article>
    );
  };

  const modalEmbed = videoModal ? toEmbedVideoUrl(videoModal.url) : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F6F1] text-[#1E2421]">
      {/* ============================================================
          FORMAL LUXURY HEADER BANNER
         ============================================================ */}
      <header className="relative overflow-hidden border-b-2 border-[#C9A96E]/60 bg-[#1E2421] text-[#F8F6F1]">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(201,169,110,0.28) 0%, rgba(30,36,33,0) 68%)',
          }}
        />

        {/* Top Bar */}
        <div className="relative z-10 mx-auto flex max-w-5xl items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <MomentaLogo variant="profile" className="h-9 w-auto sm:h-10" />
            <div className="hidden sm:block">
              <p className="font-cormorant text-[17px] font-bold leading-none tracking-wide text-[#F3EDE1]">
                {settings?.shortName || 'Momenta Photobooth'}
              </p>
              <p className="font-jakarta mt-0.5 text-[10px] uppercase tracking-[0.2em] text-[#C9A96E]">
                Digital Invitation Studio
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <a
              href="#katalog" onClick={event => { event.preventDefault(); document.getElementById('katalog')?.scrollIntoView(); }}
              className="font-jakarta hidden text-xs font-medium text-[#E5DFD2] transition hover:text-[#D9BC84] md:inline-block"
            >
              Katalog
            </a>
            <Link
              to="/galeri-contoh"
              className="font-jakarta hidden text-xs font-medium text-[#E5DFD2] transition hover:text-[#D9BC84] sm:inline-block"
            >
              Contoh Galeri
            </Link>
            <Link
              to="/photobooth-contoh"
              className="font-jakarta hidden text-xs font-medium text-[#E5DFD2] transition hover:text-[#D9BC84] sm:inline-block"
            >
              Photobooth Virtual
            </Link>
            <a
              href="#harga" onClick={event => { event.preventDefault(); document.getElementById('harga')?.scrollIntoView(); }}
              className="font-jakarta hidden text-xs font-medium text-[#E5DFD2] transition hover:text-[#D9BC84] lg:inline-block"
            >
              Harga &amp; Add-ons
            </a>
            <Link
              to="/pesan"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-[#C9A96E]/70 bg-[#C9A96E]/15 px-3.5 py-1.5 text-xs font-semibold text-[#F3E4C6] transition hover:bg-[#C9A96E] hover:text-[#1E2421]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Pesan Undangan
            </Link>
            <Link
              to="/admin"
              title="Masuk Admin Studio (Memerlukan Sandi)"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              <Lock className="h-3 w-3 text-[#C9A96E]" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </nav>
        </div>

        {/* Unified Momenta Multi-Sheet Strip (Undangan | Galeri Contoh | Photobooth Contoh) */}
        <div className="relative z-10 border-b border-white/10 bg-black/20 px-4 py-2">
          <div className="mx-auto flex max-w-5xl items-center justify-center gap-1.5 overflow-x-auto">
            <Link
              to="/katalog"
              className="font-jakarta inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#C9A96E] px-3.5 py-1 text-[11px] font-bold text-[#1E2421] shadow-xs"
            >
              <Layers className="h-3 w-3" />
              Undangan Digital
            </Link>
            <Link
              to="/galeri-contoh"
              className="font-jakarta inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-semibold text-[#F3EDE1] transition hover:border-[#C9A96E]/70 hover:bg-white/10"
            >
              <FolderUp className="h-3 w-3 text-[#D9BC84]" />
              Contoh Galeri Drive
            </Link>
            <Link
              to="/photobooth-contoh"
              className="font-jakarta inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-semibold text-[#F3EDE1] transition hover:border-[#C9A96E]/70 hover:bg-white/10"
            >
              <Camera className="h-3 w-3 text-[#D9BC84]" />
              Photobooth Virtual
            </Link>
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 mx-auto max-w-3xl px-4 pb-14 pt-10 text-center sm:px-6 sm:pb-16 sm:pt-12">
          <div className="mb-4 flex justify-center">
            <MomentaLogo
              variant="profile"
              className="h-[68px] w-auto sm:h-[82px]"
              alt={settings?.shortName || 'Momenta Photobooth'}
            />
          </div>
          <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D9BC84]">
            Official Digital Invitation Catalog
          </p>
          <h1 className="font-cormorant mt-2 text-[36px] font-bold leading-tight tracking-wide text-[#FAF6EE] sm:text-[48px]">
            {settings?.catalogHeading || 'PILIHAN TEMA'}
          </h1>
          <p className="font-jakarta mx-auto mt-2.5 max-w-xl text-[13px] leading-relaxed text-[#DCD6CA] sm:text-[15px]">
            Semua tema lengkap satu harga transparan <strong>{formatRupiah(basePrice)}</strong>, dengan pilihan fitur tambahan eksklusif Momenta Photobooth.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#katalog" onClick={event => { event.preventDefault(); document.getElementById('katalog')?.scrollIntoView(); }}
              className="font-jakarta rounded-full bg-[#C9A96E] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#1E2421] shadow-md transition hover:bg-[#DEC087]"
            >
              Lihat Koleksi Tema
            </a>
            <Link
              to="/pesan"
              className="font-jakarta inline-flex items-center gap-2 rounded-full border border-[#C9A96E]/60 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5ECD9] transition hover:bg-white/10"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#D9BC84]" />
              Pesan Sekarang
            </Link>
          </div>
        </div>
      </header>

      {/* ============================================================
          CATALOG MAIN CONTENT
         ============================================================ */}
      <main id="katalog" className="mx-auto w-full max-w-4xl flex-1 px-4 pb-16 pt-8 sm:px-6">
        {/* Category Switcher */}
        <div className="relative z-20 mx-auto -mt-14 max-w-xl rounded-2xl border border-[#DFD7C8] bg-white p-1.5 shadow-[0_14px_34px_-16px_rgba(30,36,33,0.28)]">
          <div
            role="tablist"
            aria-label="Kategori Tema Undangan"
            className="grid grid-cols-3 gap-1.5"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`font-jakarta cursor-pointer rounded-xl px-2 py-3 text-[12px] font-semibold tracking-wide transition-all sm:px-4 sm:text-[13px] ${
                    isActive
                      ? 'bg-[#1E2421] text-[#F6EFE2] shadow-sm'
                      : 'text-[#555B57] hover:bg-[#F5F1E8] hover:text-[#1E2421]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Grid */}
        <section className="mt-10 text-center">
          <h2 className="font-cormorant text-[32px] font-bold leading-tight text-[#1E2421] sm:text-[40px]">
            {currentTabMeta.title}
          </h2>
          <p className="font-jakarta mx-auto mt-1 max-w-lg text-[13px] text-[#636965]">
            {currentTabMeta.desc}
          </p>
          {activeTab !== 'non-wedding' && renderFormalDivider('PILIH & PRATINJAU DESAIN')}

          {loading ? (
            <div className="mt-10 grid grid-cols-2 gap-5 sm:gap-7">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="flex flex-col items-center rounded-2xl border border-[#E7E0D3] bg-white p-6"
                >
                  <div className="aspect-[9/18] w-full max-w-[210px] animate-pulse rounded-[30px] bg-neutral-200" />
                  <div className="mt-4 h-5 w-32 animate-pulse rounded bg-neutral-200" />
                  <div className="mt-3 h-9 w-full animate-pulse rounded-xl bg-neutral-200" />
                </div>
              ))}
            </div>
          ) : activeTab === 'wedding' ? (
            <div className="mt-8 space-y-8">
              {/* Featured Flagship Spotlight */}
              {featuredWedding && (
                <article className="overflow-hidden rounded-3xl border border-[#D8CCB7] bg-white p-5 shadow-[0_18px_46px_-22px_rgba(30,36,33,0.24)] sm:p-8">
                  <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                    <div className="md:col-span-5">
                      <PhoneMockup
                        item={featuredWedding}
                        onClick={() => navigate(`/u/${featuredWedding.demoSlug}`)}
                      />
                    </div>
                    <div className="flex flex-col items-center text-center md:col-span-7 md:items-start md:text-left">
                      <span className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-[#C9A96E] bg-[#FAF5E9] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8E6F3A]">
                        <Crown className="h-3 w-3" />
                        Tema Unggulan • {featuredWedding.label}
                      </span>
                      <h3 className="font-cormorant mt-3 text-[34px] font-bold leading-tight text-[#1E2421] sm:text-[42px]">
                        {featuredWedding.subtitle}
                      </h3>
                      <p className="font-jakarta mt-2 text-[13px] leading-relaxed text-[#5C625E] sm:text-[14px]">
                        Setiap tema hadir dengan <strong>bentuk layout, pasangan font, dan animasi motion berbeda</strong> (Classic Arch, Vogue Editorial, Minimal Polaroid, Celestial Halo, Festive Scallop &amp; Ornate Mihrab) untuk tampilan undangan yang benar-benar eksklusif.
                      </p>

                      <div className="mt-4 flex items-baseline gap-2">
                        <span className="font-jakarta text-xs uppercase tracking-wider text-[#7A7E7B]">
                          Harga Semua Tema
                        </span>
                        <span className="font-cormorant text-[32px] font-bold text-[#1E2421]">
                          {formatRupiah(basePrice)}
                        </span>
                      </div>

                      <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
                        <Link
                          to={`/u/${featuredWedding.demoSlug}`}
                          className="font-jakarta inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#D4CCB8] bg-[#FAF8F4] px-5 py-3 text-[13px] font-semibold text-[#1E2421] transition hover:border-[#1E2421] hover:bg-white"
                        >
                          <Eye className="h-4 w-4" />
                          Lihat Contoh Live
                        </Link>
                        <Link
                          to={buildOrderPageUrl(featuredWedding.themeId)}
                          className="font-jakarta inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1E2421] px-5 py-3 text-[13px] font-semibold text-[#F6EFE2] shadow-md transition hover:bg-[#2F3934]"
                        >
                          <ShoppingBag className="h-4 w-4 text-[#D9BC84]" />
                          Pesan Tema Ini
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              )}

              {restWedding.length > 0 && (
                <div className="grid grid-cols-2 gap-4 sm:gap-7">
                  {restWedding.map((item) => renderCard(item))}
                </div>
              )}
            </div>
          ) : activeTab === 'animasi' ? (
            <div className="mt-8 space-y-10">
              {[true, false].map(illustrated => {
                const group = visibleItems.filter(item => Boolean(getThemePreset(item.themeId).illustration) === illustrated);
                if (!group.length) return null;
                return (
                  <section key={String(illustrated)}>
                    {renderFormalDivider(illustrated ? 'ILUSTRASI MEMPELAI' : 'ANIMASI DENGAN FOTO')}
                    <div className="grid grid-cols-2 gap-4 sm:gap-7">
                      {group.map(renderCard)}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 space-y-12">
              <div>
                {renderFormalDivider('ULTAH & SWEET SEVENTEEN')}
                <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-7">
                  {birthdayItems.map((item) => renderCard(item))}
                </div>
              </div>

              <div>
                <h3 className="font-cormorant text-[30px] font-bold text-[#1E2421] sm:text-[34px]">
                  Walimatul Khitan &amp; Aqiqah
                </h3>
                {renderFormalDivider('KHITAN & AQIQAH')}
                <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-7">
                  {khitanItems.map((item) => renderCard(item))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ============================================================
            FLAT PRICE (100K) + 3 ADD-ONS SECTION (#harga)
           ============================================================ */}
        <section id="harga" className="mt-20">
          <div className="text-center">
            <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A7B48]">
              Simpel • Tanpa Paket Ribet
            </p>
            <h2 className="font-cormorant mt-1 text-[34px] font-bold text-[#1E2421] sm:text-[42px]">
              Harga &amp; Opsi Tambahan
            </h2>
            {renderFormalDivider('SATU HARGA LENGKAP + ADD-ONS')}
          </div>

          {/* Flat 100k All-Inclusive Card */}
          <div className="mt-8 overflow-hidden rounded-3xl border border-[#C9A96E] bg-[#1E2421] p-6 text-[#F8F6F1] shadow-[0_22px_50px_-22px_rgba(30,36,33,0.45)] sm:p-8">
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
              <div className="text-center md:col-span-5 md:border-r md:border-white/15 md:pr-6 md:text-left">
                <span className="font-jakarta inline-block rounded-full bg-[#C9A96E] px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#1E2421]">
                  All-In • Semua Tema
                </span>
                <h3 className="font-cormorant mt-3 text-[30px] font-bold text-[#FAF6EE]">
                  Undangan Digital Lengkap
                </h3>
                <p className="font-cormorant mt-2 text-[48px] font-bold leading-none text-[#DFC38D]">
                  {formatRupiah(basePrice)}
                </p>
                <p className="font-jakarta mt-2 text-xs text-[#D0CABE]">
                  Berlaku untuk seluruh 20 tema (Wedding, Animasi &amp; Non Wedding) tanpa batasan fitur dasar.
                </p>
                <Link
                  to="/pesan"
                  className="font-jakarta mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C9A96E] px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#1E2421] transition hover:bg-[#DEC087]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Pesan Undangan Sekarang
                </Link>
              </div>

              <div className="md:col-span-7">
                <p className="font-jakarta mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#D9BC84]">
                  Sudah Termasuk Seluruh Fitur Berikut:
                </p>
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {INCLUDED_CORE_FEATURES.map((feat, idx) => (
                    <li
                      key={idx}
                      className="font-jakarta flex items-start gap-2 text-xs leading-relaxed text-[#E7E1D5]"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D9BC84]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* 3 Optional Paid Add-ons (Link Khusus Pengantin — Separate from Invitation!) */}
          <div className="mt-8">
            <h3 className="font-cormorant text-center text-[26px] font-bold text-[#1E2421] sm:text-[30px]">
              Opsi Tambahan Eksklusif — Link Khusus Pengantin
            </h3>
            <p className="font-jakarta mx-auto mt-1 max-w-xl text-center text-xs leading-relaxed text-[#636965]">
              Seluruh add-on diberikan melalui <strong>link khusus terpisah untuk pengantin</strong> (tidak dicampur di dalam halaman undangan agar tampilan tetap rapi). Pesan langsung lewat formulir atau kirim pesan khusus ke WA <strong>{DEFAULT_ADMIN_WA_DISPLAY}</strong>.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {(settings?.addons || []).map((addon) => {
                const exampleRoute = getAddonExampleRoute(addon.id);
                const explainVideoUrl = getAddonExplanationVideoUrl(addon.id, addon.sampleUrl);
                const specialWaUrl = buildAddonSpecialWaUrl({
                  addonName: addon.name,
                  addonPrice: addon.price,
                  adminWa: settings?.whatsappNumber,
                });

                return (
                  <div
                    key={addon.id}
                    className="flex flex-col rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-xs transition hover:border-[#C9A96E]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E2421]">
                        {renderAddonIcon(addon.id)}
                      </div>
                      <span className="font-cormorant text-[26px] font-bold text-[#1E2421]">
                        + {formatRupiah(addon.price)}
                      </span>
                    </div>

                    <span className="font-jakarta mt-3 inline-flex w-fit items-center rounded-full border border-[#DFD7C8] bg-[#FAF6EE] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8E6F3A]">
                      Link Khusus Pengantin
                    </span>

                    <h4 className="font-cormorant mt-2 text-[22px] font-bold leading-snug text-[#1E2421]">
                      + {addon.name}
                    </h4>
                    <p className="font-jakarta mt-1.5 flex-1 text-xs leading-relaxed text-[#5C625E]">
                      {addon.description}
                    </p>

                    {/* Split into 2 buttons: 1. Video Penjelasan | 2. Link Contoh (repo integrated in momenta.biz.id) */}
                    <div className="mt-4 flex flex-col gap-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setVideoModal({
                              url: explainVideoUrl,
                              title: `Video Penjelasan — ${addon.name} (+ ${formatRupiah(addon.price)})`,
                            })
                          }
                          className="font-jakarta inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#C9A96E] bg-[#FAF6EE] px-2.5 py-2 text-[11px] font-bold text-[#7A5B28] transition hover:bg-[#C9A96E] hover:text-[#1E2421]"
                        >
                          <Play className="h-3 w-3 shrink-0 fill-current" />
                          <span>Video Penjelasan</span>
                        </button>
                        <Link
                          to={exampleRoute}
                          className="font-jakarta inline-flex items-center justify-center gap-1 rounded-xl border border-[#1E2421] bg-[#1E2421] px-2.5 py-2 text-[11px] font-bold text-[#F6EFE2] transition hover:bg-[#2F3934]"
                        >
                          <ExternalLink className="h-3 w-3 shrink-0 text-[#DFC38D]" />
                          <span>Link Contoh</span>
                        </Link>
                      </div>
                      <a
                        href={specialWaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-jakarta inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-[11px] font-bold text-white shadow-xs transition hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Pesan Khusus ke WA ({DEFAULT_ADMIN_WA_DISPLAY})
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* ============================================================
          FORMAL FOOTER
         ============================================================ */}
      <footer className="mt-auto border-t-2 border-[#C9A96E]/50 bg-[#1E2421] px-4 py-12 text-center text-[#F6EFE2]">
        <div className="mx-auto flex max-w-3xl flex-col items-center">
          <MomentaLogo
            variant="profile"
            className="h-[62px] w-auto"
            alt={settings?.brandName?.replace(' & Videobooth', '') || 'Momenta Photobooth'}
          />
          <p className="font-cormorant mt-3 text-[24px] font-bold tracking-wide text-[#F3EDE1]">
            {settings?.brandName?.replace(' & Videobooth', '') || 'Momenta Photobooth'}
          </p>
          <p className="font-jakarta mt-1 text-xs text-[#C7C2B8]">
            Undangan Digital Formal &amp; Elegan • Satu Harga {formatRupiah(basePrice)}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`https://wa.me/${resolveAdminWaNumber(settings?.whatsappNumber)}`}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-[#C9A96E]/50 px-4 py-1.5 text-xs text-[#F5ECD9] transition hover:bg-[#C9A96E] hover:text-[#1E2421]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp Admin
            </a>
            <a
              href={`https://instagram.com/${(settings?.instagramHandle || 'momenta.photoboothh').replace(/^@/, '').replace(/^momentaphotobooth$/, 'momenta.photoboothh')}`}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-1.5 text-xs text-white/90 transition hover:bg-white hover:text-[#1E2421]"
            >
              <Instagram className="h-3.5 w-3.5" />
              Instagram
            </a>
            <Link
              to="/admin"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-1.5 text-xs text-white/70 transition hover:border-[#C9A96E] hover:text-[#D9BC84]"
            >
              <Lock className="h-3 w-3" />
              Admin Studio
            </Link>
          </div>
        </div>
      </footer>

      {/* Video Penjelasan Add-on Modal */}
      {videoModal && modalEmbed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setVideoModal(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[#C9A96E]/50 bg-[#1E2421] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-[#F6EFE2]">
              <div className="flex items-center gap-2">
                <Film className="h-4 w-4 text-[#D9BC84]" />
                <span className="font-cormorant text-xl font-bold">
                  {videoModal.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVideoModal(null)}
                className="cursor-pointer rounded-full p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              {modalEmbed.type === 'video' ? (
                <video src={modalEmbed.src} controls autoPlay className="h-full w-full" />
              ) : (
                <iframe
                  src={modalEmbed.src}
                  title={videoModal.title}
                  allow="autoplay; fullscreen"
                  className="h-full w-full border-0"
                />
              )}
            </div>
            <div className="flex items-center justify-between px-5 py-3 text-xs text-white/75">
              <a
                href={videoModal.url}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#D9BC84]"
              >
                Buka video di tab baru (Google Drive)
              </a>
              <Link
                to="/pesan"
                className="rounded-lg bg-[#C9A96E] px-4 py-1.5 font-bold text-[#1E2421]"
              >
                Pesan Sekarang
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
