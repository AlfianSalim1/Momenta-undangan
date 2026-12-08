import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  Crown,
  Eye,
  Instagram,
  Lock,
  MessageCircle,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { api } from '../utils/api';
import type { BrandSettings, CatalogItem } from '../types';
import { MomentaLogo } from '../components/MomentaLogo';
import { PhoneMockup } from '../components/PhoneMockup';
import { buildOrderPageUrl, formatRupiah } from '../utils/orderSync';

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
    title: 'Koleksi Tema Animasi',
    desc: 'Sentuhan partikel bergerak yang lembut untuk kesan hidup dan berkelas.',
  },
  {
    key: 'non-wedding',
    label: 'Non Wedding',
    title: 'Koleksi Acara Spesial',
    desc: 'Pilihan elegan untuk perayaan Ulang Tahun, Walimatul Khitan, dan Aqiqah.',
  },
];

export const CatalogPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<CategoryTab>('wedding');
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

  const lowestPrice = useMemo(() => {
    if (!settings?.packages?.length) return 59000;
    return Math.min(...settings.packages.map((p) => p.price));
  }, [settings]);

  const goldPrice = useMemo(() => {
    const g = settings?.packages?.find((p) => p.id === 'gold');
    return g ? g.price : 109000;
  }, [settings]);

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

  const renderCard = (item: CatalogItem) => (
    <article
      key={item.id}
      className="group flex flex-col items-center rounded-2xl border border-[#E7E0D3] bg-white px-3.5 pb-5 pt-5 text-center shadow-[0_12px_32px_-20px_rgba(30,36,33,0.22)] transition-all duration-300 hover:border-[#C9A96E] hover:shadow-[0_18px_38px_-18px_rgba(30,36,33,0.28)] sm:px-6 sm:pb-6 sm:pt-7"
    >
      <PhoneMockup
        item={item}
        onClick={() => navigate(`/u/${item.demoSlug}`)}
      />

      <div className="mt-4 flex min-h-[22px] flex-wrap items-center justify-center gap-1.5">
        {item.isNew && (
          <span className="font-jakarta inline-flex items-center gap-1 rounded-full border border-[#C9A96E]/60 bg-[#FAF6EE] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E6F3A]">
            <Sparkles className="h-2.5 w-2.5" />
            Terbaru
          </span>
        )}
        {item.category === 'animasi' && (
          <span className="font-jakarta inline-flex items-center gap-1 rounded-full bg-[#1E2421] px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#DFC38D]">
            Gold / Platinum
          </span>
        )}
      </div>

      <h3 className="font-cormorant mt-1.5 text-[24px] font-bold leading-tight text-[#1E2421] sm:text-[28px]">
        {item.subtitle}
      </h3>
      <p className="font-jakarta mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#7A7E7B]">
        {item.label} • Mulai {formatRupiah(item.category === 'animasi' ? goldPrice : lowestPrice)}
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
          to={buildOrderPageUrl(item.themeId, item.category === 'animasi' ? 'gold' : undefined)}
          className="font-jakarta inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1E2421] px-3 py-2.5 text-[12px] font-semibold text-[#F6EFE2] shadow-sm transition hover:bg-[#2F3934]"
        >
          <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-[#D9BC84]" />
          Pesan Tema
        </Link>
      </div>
    </article>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F6F1] text-[#1E2421]">
      {/* ============================================================
          FORMAL LUXURY HEADER BANNER
         ============================================================ */}
      <header className="relative overflow-hidden border-b-2 border-[#C9A96E]/60 bg-[#1E2421] text-[#F8F6F1]">
        {/* Subtle formal radial light */}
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
            <MomentaLogo variant="cream" className="h-9 w-auto sm:h-10" />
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
              href="#katalog"
              className="font-jakarta hidden text-xs font-medium text-[#E5DFD2] transition hover:text-[#D9BC84] sm:inline-block"
            >
              Katalog
            </a>
            <a
              href="#harga"
              className="font-jakarta hidden text-xs font-medium text-[#E5DFD2] transition hover:text-[#D9BC84] sm:inline-block"
            >
              Paket &amp; Harga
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

        {/* Formal Editorial Hero Content */}
        <div className="relative z-10 mx-auto max-w-3xl px-4 pb-14 pt-10 text-center sm:px-6 sm:pb-16 sm:pt-12">
          <div className="mb-4 flex justify-center">
            <MomentaLogo
              variant="cream"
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
            {settings?.catalogSubtitle ||
              'Koleksi undangan digital formal dan elegan untuk melengkapi hari istimewa Anda.'}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#katalog"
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
        {/* Formal Segmented Category Switcher */}
        <div className="mx-auto -mt-14 relative z-20 max-w-xl rounded-2xl border border-[#DFD7C8] bg-white p-1.5 shadow-[0_14px_34px_-16px_rgba(30,36,33,0.28)]">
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

        {/* Category Section Title */}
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
              {/* Featured Flagship Spotlight Card */}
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
                        Desain klasik bernuansa hijau sage dan krem lembut dengan foto cover slideshow, profil kedua mempelai oval, hitung mundur acara, galeri lightbox, RSVP real-time, serta amplop digital.
                      </p>

                      <div className="mt-4 flex items-baseline gap-2">
                        <span className="font-jakarta text-xs uppercase tracking-wider text-[#7A7E7B]">
                          Mulai dari
                        </span>
                        <span className="font-cormorant text-[30px] font-bold text-[#1E2421]">
                          {formatRupiah(lowestPrice)}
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

              {/* Remaining Wedding Cards in Formal 2-Column Grid */}
              {restWedding.length > 0 && (
                <div className="grid grid-cols-2 gap-4 sm:gap-7">
                  {restWedding.map((item) => renderCard(item))}
                </div>
              )}
            </div>
          ) : activeTab === 'animasi' ? (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-7">
              {visibleItems.map((item) => renderCard(item))}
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
            FORMAL PACKAGES & PRICING SECTION (#harga)
           ============================================================ */}
        {settings?.packages && settings.packages.length > 0 && (
          <section id="harga" className="mt-20">
            <div className="text-center">
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A7B48]">
                Transparan &amp; Tanpa Biaya Tersembunyi
              </p>
              <h2 className="font-cormorant mt-1 text-[34px] font-bold text-[#1E2421] sm:text-[42px]">
                Pilihan Paket &amp; Harga
              </h2>
              {renderFormalDivider('PAKET UNDANGAN DIGITAL')}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {settings.packages.map((pkg) => {
                const isHighlight = pkg.id === 'gold';
                return (
                  <div
                    key={pkg.id}
                    className={`relative flex flex-col rounded-2xl border p-6 transition ${
                      isHighlight
                        ? 'border-[#C9A96E] bg-[#1E2421] text-[#F8F6F1] shadow-[0_20px_45px_-20px_rgba(30,36,33,0.45)]'
                        : 'border-[#E5DDD0] bg-white text-[#1E2421] shadow-xs'
                    }`}
                  >
                    {pkg.badge && (
                      <span
                        className={`font-jakarta mb-3 inline-flex w-fit items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] ${
                          isHighlight
                            ? 'bg-[#C9A96E] text-[#1E2421]'
                            : 'border border-[#C9A96E]/60 bg-[#FAF6EE] text-[#8E6F3A]'
                        }`}
                      >
                        {pkg.badge}
                      </span>
                    )}
                    <h3 className="font-cormorant text-[26px] font-bold">{pkg.name}</h3>
                    <p
                      className={`font-jakarta text-xs ${
                        isHighlight ? 'text-[#C9A96E]' : 'text-[#7A7E7B]'
                      }`}
                    >
                      {pkg.duration}
                    </p>
                    <p className="font-cormorant mt-3 text-[36px] font-bold leading-none">
                      {formatRupiah(pkg.price)}
                    </p>

                    <ul className="mt-5 flex-1 space-y-2.5 text-left">
                      {pkg.features.map((feat, i) => (
                        <li
                          key={i}
                          className={`font-jakarta flex items-start gap-2 text-[12.5px] leading-snug ${
                            isHighlight ? 'text-[#E7E1D5]' : 'text-[#4E5450]'
                          }`}
                        >
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              isHighlight ? 'text-[#D9BC84]' : 'text-[#748274]'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      to={buildOrderPageUrl(featuredWedding?.themeId || 'sage-classic', pkg.id)}
                      className={`font-jakarta mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold uppercase tracking-[0.12em] transition ${
                        isHighlight
                          ? 'bg-[#C9A96E] text-[#1E2421] hover:bg-[#DEC087]'
                          : 'bg-[#1E2421] text-[#F6EFE2] hover:bg-[#2F3934]'
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Pesan {pkg.name}
                    </Link>
                  </div>
                );
              })}
            </div>

            {/* Formal Feature Comparison Table */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-[#E5DDD0] bg-white shadow-xs">
              <div className="border-b border-[#EFE9DD] bg-[#FAF8F4] px-5 py-3.5 text-left">
                <h3 className="font-cormorant text-[22px] font-bold text-[#1E2421]">
                  Perbandingan Lengkap Fitur per Paket
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="font-jakarta w-full min-w-[520px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EFE9DD] bg-white text-[#636965]">
                      <th className="px-5 py-3 font-semibold">Fitur Undangan</th>
                      <th className="px-4 py-3 text-center font-bold text-[#1E2421]">Silver</th>
                      <th className="bg-[#FAF6EE] px-4 py-3 text-center font-bold text-[#8E6F3A]">
                        Gold
                      </th>
                      <th className="px-4 py-3 text-center font-bold text-[#1E2421]">Platinum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFE6] text-[#4E5450]">
                    {[
                      ['Cover, Nama Tamu (?to=), Countdown & Maps', '✓', '✓', '✓'],
                      ['RSVP & Buku Ucapan Tamu', '✓', '✓', '✓ + Export CSV'],
                      ['Pilihan Tema Animasi (Partikel Gerak)', '—', '✓', '✓'],
                      ['Galeri Foto HD + Lightbox', '—', 'Hingga 8 foto', 'Hingga 15+ foto'],
                      ['Amplop Digital (Salin Rekening)', '—', '✓', '✓'],
                      ['Link Instagram & Google Calendar', '—', '✓', '✓'],
                      ['Request Lagu MP3 Sendiri', 'Instrumen bawaan', '✓ Custom MP3', '✓ Custom MP3'],
                      ['Section Kisah Cinta (Love Story Timeline)', '—', '—', '✓ Eksklusif'],
                      ['Prioritas & Kuota Revisi', 'Revisi 1x', 'Revisi 3x', 'Express & Sepuasnya'],
                      ['Masa Aktif Undangan', '6 Bulan', '1 Tahun', 'Selamanya'],
                    ].map(([feat, s, g, p], idx) => (
                      <tr key={idx}>
                        <td className="px-5 py-2.5 font-medium text-[#1E2421]">{feat}</td>
                        <td className="px-4 py-2.5 text-center">{s}</td>
                        <td className="bg-[#FAF6EE]/60 px-4 py-2.5 text-center font-semibold text-[#1E2421]">
                          {g}
                        </td>
                        <td className="px-4 py-2.5 text-center font-semibold text-[#1E2421]">
                          {p}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ============================================================
          FORMAL FOOTER
         ============================================================ */}
      <footer className="mt-auto border-t-2 border-[#C9A96E]/50 bg-[#1E2421] px-4 py-12 text-center text-[#F6EFE2]">
        <div className="mx-auto flex max-w-3xl flex-col items-center">
          <MomentaLogo
            variant="cream"
            className="h-[62px] w-auto"
            alt={settings?.brandName || 'Momenta Photobooth & Videobooth'}
          />
          <p className="font-cormorant mt-3 text-[24px] font-bold tracking-wide text-[#F3EDE1]">
            {settings?.brandName || 'Momenta Photobooth & Videobooth'}
          </p>
          <p className="font-jakarta mt-1 text-xs text-[#C7C2B8]">
            Undangan Digital Formal &amp; Elegan • Pembayaran Aman &amp; Pengerjaan Cepat
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`https://wa.me/${(settings?.whatsappNumber || '6281234567890').replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-[#C9A96E]/50 px-4 py-1.5 text-xs text-[#F5ECD9] transition hover:bg-[#C9A96E] hover:text-[#1E2421]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp Admin
            </a>
            <a
              href={`https://instagram.com/${(settings?.instagramHandle || 'momentaphotobooth').replace(/^@/, '')}`}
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
    </div>
  );
};
