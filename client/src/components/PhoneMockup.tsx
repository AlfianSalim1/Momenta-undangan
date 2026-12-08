import React from 'react';
import { Mail, Sparkles } from 'lucide-react';
import type { CatalogItem } from '../types';
import { getThemePreset } from '../data/themePresets';
import { assetUrl } from '../utils/assets';

interface PhoneMockupProps {
  item: CatalogItem;
  onClick?: () => void;
}

/**
 * Realistic iPhone portrait frame (9:16) mirroring the exact mockup aesthetic of
 * einve.net/katalog-vendor/, rendering each theme's real cover photo, palette & typography.
 */
export const PhoneMockup: React.FC<PhoneMockupProps> = ({ item, onClick }) => {
  const theme = getThemePreset(item.themeId);
  const preview = item.preview;
  const coverImg = assetUrl(preview?.coverImage || '/images/couple-floral-cover.jpg');
  const title = preview?.coupleTitle || item.subtitle;
  const topLabel = preview?.coverSubtitleTop || 'The Wedding Of';
  const dateText = preview?.eventDateDisplay || 'Sabtu, 19 Juni 2027';
  const isLightWatercolor =
    item.themeId === 'birthday-blush' ||
    item.themeId === 'birthday-gold' ||
    item.themeId === 'khitan-sky';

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
        <div className="relative h-full w-full overflow-hidden rounded-[25px] bg-[#222]">
          {/* Top Notch */}
          <div className="absolute left-1/2 top-0 z-30 flex h-[17px] w-[48%] -translate-x-1/2 items-center justify-center gap-1.5 rounded-b-[12px] bg-[#141414]">
            <span className="h-[3px] w-[26px] rounded-full bg-[#333]" />
            <span className="h-[5px] w-[5px] rounded-full bg-[#243248]" />
          </div>

          {/* Background cover photo */}
          <img
            src={coverImg}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            style={{ filter: theme.coverGrayscale ? 'grayscale(100%)' : 'none' }}
          />

          {/* Theme Overlay */}
          <div
            className="absolute inset-0"
            style={{ background: theme.coverOverlay }}
          />

          {/* Animated badge inside screen for Animasi category */}
          {item.category === 'animasi' && (
            <div className="absolute right-2.5 top-6 z-20 flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[8px] font-medium tracking-wider text-white backdrop-blur-sm">
              <Sparkles className="h-2.5 w-2.5" />
              MOTION
            </div>
          )}

          {/* Subtle bow/arch accent for Non Wedding */}
          {item.themeId === 'birthday-blush' && (
            <div
              className="pointer-events-none absolute -left-3 -top-2 z-10 h-20 w-20 rounded-full opacity-50 blur-xl"
              style={{ background: '#F2A3BE' }}
            />
          )}

          {/* Cover Typography Layout inside phone screen */}
          <div className="relative z-20 flex h-full flex-col items-center justify-between px-3 pb-7 pt-10 text-center">
            <div className="mt-4 flex flex-col items-center">
              <span
                className="text-[10px] font-semibold tracking-wide"
                style={{
                  fontFamily: theme.displayFont,
                  color: theme.coverHeadingColor,
                  textShadow: theme.coverTextShadow,
                }}
              >
                {topLabel}
              </span>
              {item.themeId === 'sage-classic' && (
                <span className="mt-0.5 text-[7.5px] font-medium text-white drop-shadow">
                  We invited you to celebrate our wedding
                </span>
              )}
              <div
                className="mt-1.5 leading-tight"
                style={{
                  fontFamily: theme.displayFont,
                  fontStyle: theme.displayItalic ? 'italic' : 'normal',
                  fontSize: title.length > 14 ? '18px' : '22px',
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
              <span
                className="text-[7.5px] font-medium opacity-90"
                style={{
                  color: isLightWatercolor ? theme.coverTaglineColor : '#FFFFFF',
                  textShadow: isLightWatercolor ? 'none' : '0 1px 4px rgba(0,0,0,0.5)',
                }}
              >
                Kepada Yth.
              </span>
              <span
                className="mt-0.5 text-[9px] font-semibold"
                style={{
                  color: isLightWatercolor ? theme.coverHeadingColor : '#FFFFFF',
                  textShadow: isLightWatercolor ? 'none' : '0 1px 4px rgba(0,0,0,0.5)',
                }}
              >
                Tamu Undangan
              </span>
              <div
                className="mt-2.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[8px] font-semibold uppercase tracking-wider shadow-md"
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

          {/* Mini mountains wave at bottom of phone screen */}
          <svg
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 z-20 h-[24px] w-full"
            style={{ transform: 'rotate(180deg)' }}
          >
            <path
              fill={theme.waveColor}
              opacity="0.4"
              d="M473,67.3c-203.9,88.3-263.1-34-320.3,0C66,119.1,0,59.7,0,59.7V0h1000v59.7 c0,0-62.1,26.1-94.9,29.3c-32.8,3.3-62.8-12.3-75.8-22.1C806,49.6,745.3,8.7,694.9,4.7S492.4,59,473,67.3z"
            />
            <path
              fill={theme.waveColor}
              d="M766.1,28.9c-200-57.5-266,65.5-395.1,19.5C242,1.8,242,5.4,184.8,20.6C128,35.8,132.3,44.9,89.9,52.5C28.6,63.7,0,0,0,0 h1000c0,0-9.9,40.9-83.6,48.1S829.6,47,766.1,28.9z"
            />
          </svg>

          {/* Bottom home indicator bar */}
          <div className="pointer-events-none absolute bottom-1.5 left-1/2 z-30 h-[3px] w-[34%] -translate-x-1/2 rounded-full bg-white/75" />
        </div>
      </div>
    </div>
  );
};
