import React from 'react';
import { Mail, Sparkles } from 'lucide-react';
import type { CatalogItem } from '../types';
import { getThemePreset } from '../data/themePresets';
import { assetUrl } from '../utils/assets';
import { ThemeDivider } from './ThemeDivider';

interface PhoneMockupProps {
  item: CatalogItem;
  onClick?: () => void;
}

/**
 * Realistic 9:16 iPhone preview showcasing each theme's DISTINCT layout shape,
 * font pairing, decorative frame, and live subtle motion directly in the catalog!
 */
export const PhoneMockup: React.FC<PhoneMockupProps> = ({ item, onClick }) => {
  const theme = getThemePreset(item.themeId);
  const preview = item.preview;
  const coverImg = assetUrl(theme.illustration || preview?.coverImage || '/images/couple-floral-cover.jpg');
  const title = preview?.coupleTitle || item.subtitle;
  const topLabel = preview?.coverSubtitleTop || 'The Wedding Of';
  const dateText = preview?.eventDateDisplay || 'Sabtu, 19 Juni 2027';
  const isLightWatercolor =
    item.themeId === 'birthday-blush' ||
    item.themeId === 'birthday-gold' ||
    item.themeId === 'khitan-sky';

  const initials = title
    .split(/&|\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join(' & ');

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      className="group relative mx-auto w-full max-w-[238px] cursor-pointer select-none transition-transform duration-300 hover:-translate-y-1.5"
      aria-label={`Lihat contoh ${item.label} - ${item.subtitle}`}
    >
      {/* Left side hardware buttons */}
      <div className="absolute -left-[3px] top-[16%] h-[5%] w-[3px] rounded-l bg-[#1A1A1A]" />
      <div className="absolute -left-[3px] top-[24%] h-[9%] w-[3px] rounded-l bg-[#1A1A1A]" />
      <div className="absolute -left-[3px] top-[35%] h-[9%] w-[3px] rounded-l bg-[#1A1A1A]" />
      {/* Right side power button */}
      <div className="absolute -right-[3px] top-[26%] h-[12%] w-[3px] rounded-r bg-[#1A1A1A]" />

      {/* Outer iPhone bezel */}
      <div className="relative aspect-[9/18.2] w-full rounded-[32px] bg-[#141414] p-[7px] shadow-[0_18px_36px_-18px_rgba(0,0,0,0.45)] ring-1 ring-black/20">
        {/* Inner screen */}
        <div
          className="relative h-full w-full overflow-hidden rounded-[25px]"
          style={{ backgroundColor: theme.primaryBg }}
        >
          {/* Top Notch */}
          <div className="absolute left-1/2 top-0 z-30 flex h-[17px] w-[48%] -translate-x-1/2 items-center justify-center gap-1.5 rounded-b-[12px] bg-[#141414]">
            <span className="h-[3px] w-[26px] rounded-full bg-[#333]" />
            <span className="h-[5px] w-[5px] rounded-full bg-[#243248]" />
          </div>

          {/* ================================================================
              VARIANT 1: EDITORIAL-FRAME (Vogue / Luxury Double Hairline Frame)
             ================================================================ */}
          {theme.illustration ? (
            <div className="flex h-full flex-col items-center justify-center gap-[2%] px-[7%] pt-[15%] pb-[13%] text-center text-white" style={{containerType: 'inline-size'}}>
              <span className="text-[6cqw] uppercase tracking-[0.16em]">{topLabel}</span>
              <img src={coverImg} alt={theme.name} className="min-h-0 max-h-[55%] aspect-[4/5] w-[82%] rounded-t-full rounded-b-[12%] border border-white/75 object-cover shadow-lg" />
              <strong className="text-[11cqw] leading-tight" style={{fontFamily: theme.displayFont}}>{title}</strong>
              <span className="text-[7cqw]">{dateText}</span>
              <span className="shrink-0 rounded-full px-[9%] py-[3%] text-[6cqw]" style={{background: theme.buttonBg, color: theme.buttonText}}>Buka Undangan</span>
            </div>
          ) : theme.layoutVariant === 'editorial-frame' ? (
            <>
              <img
                src={coverImg}
                alt={title}
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                style={{ filter: theme.coverGrayscale ? 'grayscale(100%)' : 'none' }}
              />
              <div className="absolute inset-0" style={{ background: theme.coverOverlay }} />

              {/* Crisp Double Gold/White Hairline Frame */}
              <div
                className="pointer-events-none absolute inset-2.5 z-10 border"
                style={{ borderColor: `${theme.accentCream}88` }}
              >
                <div
                  className="absolute inset-1 border"
                  style={{ borderColor: `${theme.accentCream}38` }}
                />
              </div>

              <div className="relative z-20 flex h-full flex-col items-center justify-between px-5 pb-7 pt-9 text-center">
                {/* Monogram Crest */}
                <div className="flex flex-col items-center">
                  <div
                    className="flex h-9 w-9 items-center justify-center border text-[9px] font-semibold tracking-widest"
                    style={{
                      fontFamily: theme.displayFont,
                      borderColor: `${theme.accentCream}99`,
                      color: theme.accentCream,
                      backgroundColor: 'rgba(0,0,0,0.28)',
                    }}
                  >
                    {initials || 'M'}
                  </div>
                  <span
                    className="mt-2 text-[10px]"
                    style={{
                      fontFamily: theme.scriptFont,
                      color: theme.coverTaglineColor,
                    }}
                  >
                    {topLabel}
                  </span>
                </div>

                {/* High-fashion editorial headline */}
                <div className="my-auto flex flex-col items-center">
                  <div
                    className={`leading-[1.08] tracking-[0.06em] ${
                      theme.displayUppercase ? 'uppercase' : ''
                    }`}
                    style={{
                      fontFamily: theme.displayFont,
                      fontStyle: theme.displayItalic ? 'italic' : 'normal',
                      fontSize: title.length > 14 ? '15px' : '19px',
                      color: theme.coverHeadingColor,
                      textShadow: theme.coverTextShadow,
                    }}
                  >
                    {title}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="h-[1px] w-5" style={{ backgroundColor: theme.accentCream }} />
                    <span
                      className="text-[7px] font-medium uppercase tracking-[0.18em]"
                      style={{ fontFamily: theme.bodyFont, color: theme.coverDateColor }}
                    >
                      {dateText}
                    </span>
                    <span className="h-[1px] w-5" style={{ backgroundColor: theme.accentCream }} />
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-[6.5px] uppercase tracking-[0.2em] text-white/80">
                    Kepada Yth. Tamu
                  </span>
                  <div
                    className="motion-sheen mt-2 inline-flex items-center gap-1 px-3.5 py-1.5 text-[7.5px] font-bold uppercase tracking-[0.16em] shadow-md"
                    style={{
                      backgroundColor: theme.buttonBg,
                      color: theme.buttonText,
                    }}
                  >
                    <Mail className="h-2.5 w-2.5" />
                    Buka Undangan
                  </div>
                </div>
              </div>
            </>
          ) : theme.layoutVariant === 'minimal-polaroid' ? (
            /* ================================================================
               VARIANT 2: MINIMAL-POLAROID (Angled Polaroid Stack + Clean Editorial)
               ================================================================ */
            <>
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, ${theme.secondaryBg} 0%, ${theme.primaryBg} 100%)`,
                }}
              />
              <div className="relative z-20 flex h-full flex-col items-center justify-between px-4 pb-6 pt-8 text-center">
                <div>
                  <p
                    className="text-[12px] leading-none"
                    style={{ fontFamily: theme.scriptFont, color: theme.accentCream }}
                  >
                    {topLabel}
                  </p>
                  <div
                    className={`mt-1 leading-tight ${theme.displayUppercase ? 'uppercase tracking-[0.08em]' : ''}`}
                    style={{
                      fontFamily: theme.displayFont,
                      fontStyle: theme.displayItalic ? 'italic' : 'normal',
                      fontSize: title.length > 14 ? '16px' : '20px',
                      color: theme.coverHeadingColor,
                    }}
                  >
                    {title}
                  </div>
                </div>

                {/* Tilted Polaroid Photo Card */}
                <div className="motion-polaroid-float relative my-1 w-[78%] rounded-[4px] bg-[#FFFDF9] p-1.5 pb-4 shadow-[0_12px_26px_rgba(0,0,0,0.34)]">
                  <div className="aspect-[4/4.6] w-full overflow-hidden bg-neutral-200">
                    <img
                      src={coverImg}
                      alt={title}
                      className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <p
                    className="mt-1.5 truncate text-[10px]"
                    style={{ fontFamily: theme.scriptFont, color: theme.secondaryBg }}
                  >
                    {dateText}
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-[7px] text-white/85">Kepada Yth. Tamu Undangan</span>
                  <div
                    className="mt-1.5 inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-[7.5px] font-bold uppercase tracking-wider shadow-md"
                    style={{ backgroundColor: theme.buttonBg, color: theme.buttonText }}
                  >
                    <Mail className="h-2.5 w-2.5" />
                    Buka Undangan
                  </div>
                </div>
              </div>
            </>
          ) : theme.layoutVariant === 'ethereal-halo' ? (
            /* ================================================================
               VARIANT 3: ETHEREAL-HALO (Rotating Celestial Double Ring + Medallion)
               ================================================================ */
            <>
              <img
                src={coverImg}
                alt={title}
                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-[3px]"
              />
              <div className="absolute inset-0" style={{ background: theme.coverOverlay }} />

              <div className="absolute right-2.5 top-6 z-20 flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[7.5px] font-medium tracking-wider text-white backdrop-blur-sm">
                <Sparkles className="h-2.5 w-2.5 text-[#F1D49B]" />
                MOTION
              </div>

              <div className="relative z-20 flex h-full flex-col items-center justify-between px-4 pb-6 pt-9 text-center">
                <span
                  className="text-[12px]"
                  style={{ fontFamily: theme.scriptFont, color: theme.coverTaglineColor }}
                >
                  {topLabel}
                </span>

                {/* Rotating Double Celestial Halo Medallion */}
                <div className="relative my-1 flex h-[112px] w-[112px] items-center justify-center">
                  <div
                    className="motion-halo-cw absolute inset-0 rounded-full border border-dashed opacity-75"
                    style={{ borderColor: theme.accentCream }}
                  />
                  <div
                    className="motion-halo-ccw absolute inset-1.5 rounded-full border opacity-45"
                    style={{ borderColor: theme.accentCream }}
                  />
                  <div className="h-[92px] w-[92px] overflow-hidden rounded-full border-2 border-white/80 shadow-xl">
                    <img
                      src={coverImg}
                      alt={title}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  <div
                    className="leading-tight"
                    style={{
                      fontFamily: theme.displayFont,
                      fontSize: title.length > 14 ? '17px' : '21px',
                      color: theme.coverHeadingColor,
                      textShadow: theme.coverTextShadow,
                    }}
                  >
                    {title}
                  </div>
                  <span
                    className="mt-1 text-[7.5px] tracking-widest opacity-90"
                    style={{ fontFamily: theme.bodyFont, color: theme.coverDateColor }}
                  >
                    {dateText}
                  </span>
                  <div
                    className="mt-2.5 inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-[7.5px] font-bold uppercase tracking-wider shadow-md"
                    style={{ backgroundColor: theme.buttonBg, color: theme.buttonText }}
                  >
                    <Mail className="h-2.5 w-2.5" />
                    Buka Undangan
                  </div>
                </div>
              </div>
            </>
          ) : theme.layoutVariant === 'festive-scallop' ? (
            /* ================================================================
               VARIANT 4: FESTIVE-SCALLOP (Birthday Celebration Arch + Ribbon)
               ================================================================ */
            <>
              <img
                src={coverImg}
                alt={title}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0" style={{ background: theme.coverOverlay }} />

              {/* Decorative Festive Arch Frame */}
              <div className="relative z-20 flex h-full flex-col items-center justify-between px-3.5 pb-6 pt-8 text-center">
                <div className="motion-festive-bob rounded-full bg-white/85 px-3 py-0.5 shadow-sm backdrop-blur-xs">
                  <span
                    className="text-[9px] font-semibold"
                    style={{ fontFamily: theme.displayFont, color: theme.coverHeadingColor }}
                  >
                    ✦ {topLabel} ✦
                  </span>
                </div>

                {/* Scalloped Arch Photo Badge */}
                <div className="my-1 w-[74%] rounded-t-full rounded-b-2xl border-2 border-white/90 bg-white/75 p-1.5 shadow-lg backdrop-blur-xs">
                  <div className="aspect-[4/4.2] w-full overflow-hidden rounded-t-full rounded-b-xl">
                    <img
                      src={coverImg}
                      alt={title}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <div
                    className="mt-1.5 leading-tight"
                    style={{
                      fontFamily: theme.displayFont,
                      fontSize: title.length > 14 ? '14px' : '16px',
                      color: theme.coverHeadingColor,
                    }}
                  >
                    {title}
                  </div>
                  <span
                    className="text-[7px] font-semibold"
                    style={{ color: theme.coverDateColor }}
                  >
                    {dateText}
                  </span>
                </div>

                <div
                  className="inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-[7.5px] font-bold uppercase tracking-wider shadow-md"
                  style={{ backgroundColor: theme.buttonBg, color: theme.buttonText }}
                >
                  <Mail className="h-2.5 w-2.5" />
                  Buka Undangan
                </div>
              </div>
            </>
          ) : theme.layoutVariant === 'islamic-dome' ? (
            /* ================================================================
               VARIANT 5: ISLAMIC-DOME (Mihrab / Ogee Dome Arch + Swaying Crescent)
               ================================================================ */
            <>
              <img
                src={coverImg}
                alt={title}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0" style={{ background: theme.coverOverlay }} />

              {/* Ornate Mihrab Arch SVG Frame */}
              <svg
                viewBox="0 0 200 380"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-2 z-10 h-[calc(100%-16px)] w-[calc(100%-16px)]"
              >
                <path
                  d="M12,368 L12,115 C12,68 62,38 100,12 C138,38 188,68 188,115 L188,368 Z"
                  fill="none"
                  stroke={isLightWatercolor ? theme.primaryBg : theme.accentCream}
                  strokeWidth="1.8"
                  opacity="0.7"
                />
                <path
                  d="M18,362 L18,118 C18,74 65,46 100,22 C135,46 182,74 182,118 L182,362 Z"
                  fill="none"
                  stroke={isLightWatercolor ? theme.primaryBg : theme.accentCream}
                  strokeWidth="0.8"
                  strokeDasharray="3 3"
                  opacity="0.55"
                />
              </svg>

              <div className="relative z-20 flex h-full flex-col items-center justify-between px-4 pb-7 pt-10 text-center">
                {/* Swaying Hanging Crescent */}
                <div className="motion-lantern flex flex-col items-center">
                  <span
                    className="h-3 w-[1px] opacity-60"
                    style={{ backgroundColor: theme.coverHeadingColor }}
                  />
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 fill-current"
                    style={{ color: theme.coverHeadingColor }}
                  >
                    <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
                  </svg>
                </div>

                <div className="my-auto flex flex-col items-center">
                  <span
                    className="text-[9px] font-semibold uppercase tracking-[0.14em]"
                    style={{
                      fontFamily: theme.displayFont,
                      color: theme.coverHeadingColor,
                      textShadow: theme.coverTextShadow,
                    }}
                  >
                    {topLabel}
                  </span>
                  <div
                    className="mt-1.5 leading-tight"
                    style={{
                      fontFamily: theme.displayFont,
                      fontSize: title.length > 14 ? '15px' : '19px',
                      color: theme.coverHeadingColor,
                      textShadow: theme.coverTextShadow,
                    }}
                  >
                    {title}
                  </div>
                  <span
                    className="mt-1.5 text-[7.5px] font-medium"
                    style={{ fontFamily: theme.bodyFont, color: theme.coverDateColor }}
                  >
                    {dateText}
                  </span>
                </div>

                <div
                  className="inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-[7.5px] font-bold uppercase tracking-wider shadow-md"
                  style={{ backgroundColor: theme.buttonBg, color: theme.buttonText }}
                >
                  <Mail className="h-2.5 w-2.5" />
                  Buka Undangan
                </div>
              </div>
            </>
          ) : (
            /* ================================================================
               VARIANT 6: CLASSIC-ARCH (Botanical Arch + Ken Burns + Mountains Wave)
               ================================================================ */
            <>
              <img
                src={coverImg}
                alt={title}
                className="motion-kenburns absolute inset-0 h-full w-full object-cover object-center"
                style={{ filter: theme.coverGrayscale ? 'grayscale(100%)' : 'none' }}
              />
              <div className="absolute inset-0" style={{ background: theme.coverOverlay }} />

              {item.category === 'animasi' && (
                <div className="absolute right-2.5 top-6 z-20 flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[7.5px] font-medium tracking-wider text-white backdrop-blur-sm">
                  <Sparkles className="h-2.5 w-2.5" />
                  MOTION
                </div>
              )}

              {/* Botanical Soft Arch Frame */}
              <div
                className="pointer-events-none absolute inset-x-3 bottom-7 top-7 z-10 rounded-t-[110px] rounded-b-[16px] border"
                style={{ borderColor: `${theme.accentCream}66` }}
              />

              <div className="relative z-20 flex h-full flex-col items-center justify-between px-4 pb-7 pt-11 text-center">
                <div className="mt-3 flex flex-col items-center">
                  <span
                    className="text-[12px]"
                    style={{
                      fontFamily: theme.scriptFont,
                      color: theme.coverHeadingColor,
                      textShadow: theme.coverTextShadow,
                    }}
                  >
                    {topLabel}
                  </span>
                  <div
                    className="mt-1 leading-tight"
                    style={{
                      fontFamily: theme.displayFont,
                      fontStyle: theme.displayItalic ? 'italic' : 'normal',
                      fontSize: title.length > 14 ? '17px' : '21px',
                      color: theme.coverHeadingColor,
                      textShadow: theme.coverTextShadow,
                    }}
                  >
                    {title}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span
                      className="h-[1px] w-4 opacity-70"
                      style={{ backgroundColor: theme.coverDateColor }}
                    />
                    <span
                      className="text-[8px] font-medium tracking-wide"
                      style={{
                        fontFamily: theme.bodyFont,
                        color: theme.coverDateColor,
                        textShadow: isLightWatercolor ? 'none' : '0 1px 4px rgba(0,0,0,0.45)',
                      }}
                    >
                      {dateText}
                    </span>
                    <span
                      className="h-[1px] w-4 opacity-70"
                      style={{ backgroundColor: theme.coverDateColor }}
                    />
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-[7.5px] font-medium text-white/90 drop-shadow">
                    Kepada Yth. Tamu Undangan
                  </span>
                  <div
                    className="mt-2 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[8px] font-semibold uppercase tracking-wider shadow-md"
                    style={{
                      backgroundColor: theme.buttonBg,
                      color: theme.buttonText,
                    }}
                  >
                    <Mail className="h-2.5 w-2.5" />
                    Buka Undangan
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Distinct Bottom Theme Divider */}
          {!theme.illustration && <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20">
            <ThemeDivider
              styleType={theme.dividerStyle}
              color={theme.waveColor}
              accentColor={theme.accentCream}
              compact
            />
          </div>}

          {/* Bottom home indicator bar */}
          <div className="pointer-events-none absolute bottom-1.5 left-1/2 z-30 h-[3px] w-[34%] -translate-x-1/2 rounded-full bg-white/75" />
        </div>
      </div>
    </div>
  );
};
