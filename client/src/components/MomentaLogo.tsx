import React from 'react';
import { assetUrl } from '../utils/assets';

interface MomentaLogoProps {
  variant?: 'dark' | 'cream' | 'white' | 'original' | 'sage' | 'profile';
  className?: string;
  alt?: string;
}

const VARIANT_SRC: Record<NonNullable<MomentaLogoProps['variant']>, string> = {
  profile: '/logo/momenta-instagram.jpg',
  dark: '/logo/momenta-logo-dark.png',
  cream: '/logo/momenta-logo-cream.png',
  white: '/logo/momenta-logo-white.png',
  original: '/logo/momenta-logo-original.png',
  sage: '/logo/momenta-logo-sage.png',
};

export const MomentaLogo: React.FC<MomentaLogoProps> = ({
  variant = 'dark',
  className = 'h-16 w-auto',
  alt = 'Momenta Photobooth',
}) => {
  return (
    <img
      src={assetUrl(VARIANT_SRC[variant])}
      alt={alt}
      className={`object-contain select-none ${variant === 'profile' ? 'rounded-full' : ''} ${className}`}
      draggable={false}
    />
  );
};
