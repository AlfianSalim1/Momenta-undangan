import React from 'react';
import type { ThemeDividerStyle } from '../data/themePresets';
import { MountainsWave } from './MountainsWave';

interface ThemeDividerProps {
  styleType: ThemeDividerStyle;
  color: string;
  accentColor?: string;
  compact?: boolean;
}

export const ThemeDivider: React.FC<ThemeDividerProps> = ({
  styleType,
  color,
  accentColor = '#DFC38D',
  compact = false,
}) => {
  if (styleType === 'wave') {
    return (
      <MountainsWave
        color={color}
        position="bottom"
        height={compact ? 24 : 120}
        className={compact ? '' : 'sm:!h-[150px]'}
      />
    );
  }

  if (styleType === 'hairline') {
    return (
      <div
        className={`relative w-full ${compact ? 'h-[20px]' : 'h-[48px]'}`}
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${color} 100%)`,
        }}
      >
        <div className="absolute inset-x-4 bottom-2 flex items-center justify-center gap-2 sm:inset-x-10">
          <span
            className="h-[1px] flex-1 opacity-75"
            style={{ backgroundColor: accentColor }}
          />
          <span
            className={`${compact ? 'h-1.5 w-1.5' : 'h-2.5 w-2.5'} rotate-45 border`}
            style={{ borderColor: accentColor, backgroundColor: color }}
          />
          <span
            className="h-[1px] flex-1 opacity-75"
            style={{ backgroundColor: accentColor }}
          />
        </div>
      </div>
    );
  }

  if (styleType === 'arch') {
    return (
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className={`pointer-events-none block w-full ${compact ? 'h-[22px]' : 'h-[68px] sm:h-[96px]'}`}
      >
        <path
          d="M0,120 L0,78 Q720,-35 1440,78 L1440,120 Z"
          fill={color}
          opacity="0.35"
        />
        <path d="M0,120 L0,96 Q720,0 1440,96 L1440,120 Z" fill={color} />
      </svg>
    );
  }

  if (styleType === 'scallop') {
    return (
      <svg
        viewBox="0 0 1200 80"
        preserveAspectRatio="none"
        className={`pointer-events-none block w-full ${compact ? 'h-[18px]' : 'h-[48px] sm:h-[64px]'}`}
      >
        <path
          d="M0,80 L0,36 Q60,-8 120,36 Q180,-8 240,36 Q300,-8 360,36 Q420,-8 480,36 Q540,-8 600,36 Q660,-8 720,36 Q780,-8 840,36 Q900,-8 960,36 Q1020,-8 1080,36 Q1140,-8 1200,36 L1200,80 Z"
          fill={color}
          opacity="0.35"
        />
        <path
          d="M0,80 L0,50 Q60,8 120,50 Q180,8 240,50 Q300,8 360,50 Q420,8 480,50 Q540,8 600,50 Q660,8 720,50 Q780,8 840,50 Q900,8 960,50 Q1020,8 1080,50 Q1140,8 1200,50 L1200,80 Z"
          fill={color}
        />
      </svg>
    );
  }

  // 'dome' — Ornate Islamic Ogee / Mihrab curve
  return (
    <svg
      viewBox="0 0 1440 130"
      preserveAspectRatio="none"
      className={`pointer-events-none block w-full ${compact ? 'h-[24px]' : 'h-[76px] sm:h-[104px]'}`}
    >
      <path
        d="M0,130 L0,95 C320,95 540,60 720,8 C900,60 1120,95 1440,95 L1440,130 Z"
        fill={color}
        opacity="0.35"
      />
      <path
        d="M0,130 L0,106 C340,106 560,72 720,24 C880,72 1100,106 1440,106 L1440,130 Z"
        fill={color}
      />
    </svg>
  );
};
