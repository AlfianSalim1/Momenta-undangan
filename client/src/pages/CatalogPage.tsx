import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Heart, Instagram, MessageCircle, Settings } from 'lucide-react';
import { api } from '../utils/api';
import type { BrandSettings, CatalogItem } from '../types';
import { MountainsWave } from '../components/MountainsWave';
import { MomentaLogo } from '../components/MomentaLogo';
import { PhoneMockup } from '../components/PhoneMockup';

type CategoryTab = 'wedding' | 'animasi' | 'non-wedding';

const CATEGORY_TABS: { key: CategoryTab; label: string; title: string }[] = [
  { key: 'wedding', label: 'Wedding', title: 'Tema Wedding' },
  { key: 'animasi', label: 'Animasi', title: 'Tema Animasi' },
  { key: 'non-wedding', label: 'Non Wedding', title: 'Tema Non Wedding' },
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

  const visibleItems = useMemo(
    () => items.filter((item) => item.category === activeTab),
    [items, activeTab]
  );

  const featuredWedding = useMemo(
    () => (activeTab === 'wedding' ? visibleItems.find((i) => i.featured) || visibleItems[0] : null),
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

  const buildWhatsappOrderLink = (item: CatalogItem) => {
    const phone = (settings?.whatsappNumber || '6281234567890').replace(/[^0-9]/g, '');
    const template =
      settings?.whatsappOrderTemplate ||
      'Halo Momenta Photobooth, saya tertarik memesan undangan digital tema {themeName} ({demoLabel}).';
    const text = template
      .replace('{themeName}', item.subtitle)
      .replace('{demoLabel}', item.label);
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  };

  const renderCard = (item: CatalogItem, centeredSingle = false) => (
    <div
      key={item.id}
      className={`flex flex-col items-center text-center ${
        centeredSingle ? 'mx-auto w-full max-w-[260px]' : 'w-full'
      }`}
    >
      <PhoneMockup
        item={item}
        onClick={() => navigate(`/u/${item.demoSlug}`)}
      />

      <h3 className="font-fraunces mt-4 text-[21px] font-semibold leading-tight text-[#3C3C3C] sm:text-[24px]">
        {item.label}
      </h3>
      <p className="font-poppins mt-0.5 text-[12px] font-normal text-[#777777]">
        {item.subtitle}
      </p>

      <div className="mt-2 flex min-h-[24px] items-center justify-center">
        {item.isNew && (
          <span className="font-poppins inline-block rounded-full border-[1.4px] border-[#3C3C3C] px-3.5 py-0.5 text-[10px] font-medium tracking-[0.2em] text-[#3C3C3C] sm:px-4 sm:text-[11px]">
            NEW !!!
          </span>
        )}
      </div>

      <Link
        to={`/u/${item.demoSlug}`}
        className="font-poppins mt-3 inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[15px] bg-[#353535] px-4 py-2.5 text-[12px] font-medium text-white shadow-[0px_10px_20px_-10px_#3C3C3C] transition-all duration-200 hover:bg-[#1f1f1f] hover:shadow-[0px_12px_22px_-8px_#3C3C3C] sm:gap-2 sm:px-7 sm:text-[14px]"
      >
        <Eye className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
        Lihat Contoh
      </Link>

      <a
        href={buildWhatsappOrderLink(item)}
        target="_blank"
        rel="noreferrer"
        className="font-poppins mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#6B6B6B] underline-offset-4 transition-colors hover:text-[#353535] hover:underline"
      >
        Pesan Tema Ini
      </a>
    </div>
  );

  const renderHeartDivider = (subtitle: string) => (
    <div className="my-4 flex flex-col items-center">
      <div className="flex w-full max-w-[520px] items-center gap-4">
        <div className="h-[1px] flex-1 bg-[#3C3C3C]/70" />
        <Heart className="h-4 w-4 fill-[#3C3C3C] text-[#3C3C3C]" />
        <div className="h-[1px] flex-1 bg-[#3C3C3C]/70" />
      </div>
      <p className="font-poppins mt-4 text-[14px] text-[#3C3C3C]/90">
        {subtitle}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#3C3C3C]">
      {/* Exact 3-layer dark charcoal top mountains wave */}
      <div className="relative">
        <MountainsWave color="#353535" position="top" height={60} />
        <Link
          to="/admin"
          title="Masuk ke Admin Studio Momenta"
          className="font-poppins absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-[11px] font-medium text-[#353535] shadow-md backdrop-blur-sm transition hover:bg-white sm:right-5 sm:top-4"
        >
          <Settings className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Admin Studio</span>
        </Link>
      </div>

      {/* Centered 720px Catalog Column — matching einve.net/katalog-vendor/ */}
      <main className="mx-auto w-full max-w-[720px] flex-1 px-4 pb-16 pt-6 sm:px-6">
        {/* User Brand Logo: Momenta Photobooth */}
        <div className="mb-6 flex flex-col items-center">
          <MomentaLogo
            variant="dark"
            className="h-[74px] w-auto sm:h-[88px]"
            alt={settings?.shortName || 'Momenta Photobooth'}
          />
        </div>

        {/* Hero Heading & Subtitle */}
        <header className="text-center">
          <h1 className="font-fraunces text-[24px] font-semibold leading-[1.5] tracking-[0.02em] text-[#3C3C3C] sm:text-[26px]">
            {settings?.catalogHeading || 'PILIHAN TEMA'}
          </h1>
          <p className="font-fraunces mt-1 text-[16px] font-semibold leading-[1.6] text-[#3C3C3C] sm:text-[20px]">
            {settings?.catalogSubtitle ||
              'Tekan Tombol di bawah untuk melihat katalog undangan kami.'}
          </p>

          {/* 3 Equal-Width Filter Tab Buttons (Wedding | Animasi | Non Wedding) */}
          <div
            role="tablist"
            aria-label="Kategori Tema Undangan"
            className="mt-6 grid grid-cols-3 gap-2 sm:gap-3"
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
                  className={`font-poppins cursor-pointer rounded-[7px] px-2 py-2.5 text-[13px] font-medium transition-all duration-200 sm:px-4 sm:py-3 sm:text-[14px] ${
                    isActive
                      ? 'border border-[#E9E9E9] bg-white text-[#3C3C3C] shadow-[0px_8px_22px_-6px_rgba(60,60,60,0.28)]'
                      : 'bg-[#353535] text-white shadow-[0px_10px_20px_-10px_#3C3C3C] hover:bg-[#242424]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Active Category Title + Divider */}
        <section className="mt-10 text-center">
          <h2 className="font-fraunces text-[30px] font-semibold leading-tight text-[#3C3C3C] sm:text-[35px]">
            {currentTabMeta.title}
          </h2>

          {activeTab !== 'non-wedding' && renderHeartDivider('Click to see the design')}

          {loading ? (
            <div className="mt-12 grid grid-cols-2 gap-6 sm:gap-10">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="flex flex-col items-center">
                  <div className="aspect-[9/18] w-full max-w-[220px] animate-pulse rounded-[30px] bg-neutral-200" />
                  <div className="mt-4 h-5 w-28 animate-pulse rounded bg-neutral-200" />
                  <div className="mt-3 h-9 w-36 animate-pulse rounded-full bg-neutral-200" />
                </div>
              ))}
            </div>
          ) : activeTab === 'wedding' ? (
            <div className="mt-8 space-y-12">
              {/* Row 1: Single centered flagship card (exact einve layout!) */}
              {featuredWedding && (
                <div className="flex justify-center">
                  {renderCard(featuredWedding, true)}
                </div>
              )}

              {/* Remaining Wedding cards in 2-column grid (kept 2-col on mobile too like einve!) */}
              {restWedding.length > 0 && (
                <div className="grid grid-cols-2 gap-x-5 gap-y-12 sm:gap-x-12 sm:gap-y-14">
                  {restWedding.map((item) => renderCard(item))}
                </div>
              )}
            </div>
          ) : activeTab === 'animasi' ? (
            <div className="mt-8 space-y-12">
              <div className="grid grid-cols-2 gap-x-5 gap-y-12 sm:gap-x-12">
                {visibleItems.slice(0, 2).map((item) => renderCard(item))}
              </div>
              {visibleItems.slice(2).map((item) => (
                <div key={item.id} className="flex justify-center">
                  {renderCard(item, true)}
                </div>
              ))}
            </div>
          ) : (
            /* Non Wedding: Birthday + Khitan & Aqiqah subcategories */
            <div className="mt-4 space-y-14">
              <div>
                {renderHeartDivider('Click to see the design Birthday')}
                <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-12 sm:gap-x-12">
                  {birthdayItems.map((item) => renderCard(item))}
                </div>
              </div>

              <div>
                <h3 className="font-fraunces text-[26px] font-semibold text-[#3C3C3C] sm:text-[30px]">
                  Khitan &amp; Aqiqah
                </h3>
                {renderHeartDivider('Click to see the design Khitan & Aqiqah')}
                <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-12 sm:gap-x-12">
                  {khitanItems.map((item) => renderCard(item))}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Bottom Inverted Mountains Wave + Clean Momenta Photobooth Footer */}
      <footer className="mt-auto">
        <MountainsWave color="#353535" position="bottom" height={60} />
        <div className="bg-[#353535] px-4 pb-10 pt-5 text-center text-white">
          <div className="mx-auto flex max-w-[720px] flex-col items-center">
            <MomentaLogo
              variant="cream"
              className="h-[58px] w-auto"
              alt={settings?.brandName || 'Momenta Photobooth & Videobooth'}
            />
            <p className="font-fraunces mt-3 text-[16px] text-[#F3EDE1]">
              {settings?.brandName || 'Momenta Photobooth & Videobooth'}
            </p>
            <p className="font-poppins mt-1 text-[12px] text-white/70">
              Digital Invitation Studio • Cepat, Elegan &amp; Custom Sesuai Keinginan Anda
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              <a
                href={`https://wa.me/${(settings?.whatsappNumber || '6281234567890').replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-1.5 text-[12px] text-white transition hover:bg-white hover:text-[#353535]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <a
                href={`https://instagram.com/${(settings?.instagramHandle || 'momentaphotobooth').replace(/^@/, '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-1.5 text-[12px] text-white transition hover:bg-white hover:text-[#353535]"
              >
                <Instagram className="h-3.5 w-3.5" />
                Instagram
              </a>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-[12px] text-white/80 transition hover:border-white hover:text-white"
              >
                <Settings className="h-3.5 w-3.5" />
                Admin
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
