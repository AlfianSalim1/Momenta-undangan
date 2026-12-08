import React, { useEffect, useRef } from 'react';

export type ParticleEffectType =
  | 'none'
  | 'petals'
  | 'sparkles'
  | 'clouds'
  | 'confetti'
  | 'gold-dust';

interface FloatingParticlesProps {
  effect: ParticleEffectType;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  opacity: number;
  phase: number;
  color: string;
}

const CONFETTI_COLORS = ['#F4B6C2', '#F7D794', '#A8E6CF', '#FFD3B6', '#D5AAFF', '#FFFFFF'];

export const FloatingParticles: React.FC<FloatingParticlesProps> = ({ effect }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (effect === 'none') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const count =
      effect === 'sparkles'
        ? 46
        : effect === 'gold-dust'
        ? 34
        : effect === 'confetti'
        ? 32
        : effect === 'clouds'
        ? 14
        : 26;

    const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size:
        effect === 'clouds'
          ? 65 + Math.random() * 90
          : effect === 'sparkles'
          ? 2 + Math.random() * 3.5
          : effect === 'gold-dust'
          ? 1.5 + Math.random() * 2.6
          : effect === 'confetti'
          ? 5 + Math.random() * 6
          : 7 + Math.random() * 8,
      vx:
        effect === 'clouds'
          ? 0.22 + Math.random() * 0.3
          : effect === 'gold-dust'
          ? (Math.random() - 0.5) * 0.25
          : (Math.random() - 0.5) * 0.65,
      vy:
        effect === 'clouds'
          ? (Math.random() - 0.5) * 0.08
          : effect === 'sparkles' || effect === 'gold-dust'
          ? -0.18 - Math.random() * 0.38
          : effect === 'confetti'
          ? 0.75 + Math.random() * 0.95
          : 0.55 + Math.random() * 0.85,
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * (effect === 'confetti' ? 0.06 : 0.025),
      opacity:
        effect === 'clouds'
          ? 0.08 + Math.random() * 0.1
          : effect === 'gold-dust'
          ? 0.22 + Math.random() * 0.42
          : 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
    }));

    const render = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x +=
          p.vx +
          (effect === 'petals' || effect === 'confetti'
            ? Math.sin(time * 0.001 + p.phase) * 0.45
            : 0);
        p.y += p.vy;
        p.angle += p.vAngle;

        if (p.y > canvas.height + 40) {
          p.y = -30;
          p.x = Math.random() * canvas.width;
        }
        if (p.y < -40) {
          p.y = canvas.height + 30;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 120) p.x = -120;
        if (p.x < -120) p.x = canvas.width + 120;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        if (effect === 'petals') {
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = '#F7E7EB';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (effect === 'sparkles' || effect === 'gold-dust') {
          const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(time * 0.002 + p.phase));
          ctx.globalAlpha = p.opacity * twinkle;
          ctx.fillStyle = effect === 'gold-dust' ? '#DFC38D' : '#F6DC9D';
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (effect === 'confetti') {
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        } else if (effect === 'clouds') {
          const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, p.size);
          grad.addColorStop(0, `rgba(255,255,255,${p.opacity})`);
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [effect]);

  if (effect === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
};
