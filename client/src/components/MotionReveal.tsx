import React, { useEffect, useRef, useState } from 'react';
import type { ThemeMotionStyle } from '../data/themePresets';

interface MotionRevealProps {
  motion: ThemeMotionStyle;
  delayMs?: number;
  alternate?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const MotionReveal: React.FC<MotionRevealProps> = ({
  motion,
  delayMs = 0,
  alternate = false,
  className = '',
  children,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const revealClass =
    motion === 'polaroid-drift' && alternate
      ? 'reveal-polaroid-drift-alt'
      : `reveal-${motion}`;

  return (
    <div
      ref={ref}
      className={`${className} ${visible ? revealClass : 'reveal-hidden'}`.trim()}
      style={visible && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
};
