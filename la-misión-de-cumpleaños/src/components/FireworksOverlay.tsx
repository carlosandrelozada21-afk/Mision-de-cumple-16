import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { audio } from '../game/audio';

export interface FireworksOverlayHandle {
  launchMassiveSalvo: () => void;
}

interface OverlayRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  size: number;
}

interface OverlayParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  kind: 'star' | 'confetti' | 'spark';
  spin: number;
}

const BRIGHT_COLORS = [
  '#ff4d8d',
  '#ffe047',
  '#4ef5e2',
  '#ff8a3d',
  '#c77dff',
  '#7cff6b',
  '#ffffff',
  '#4cc9f0',
];

export const FireworksOverlay = forwardRef<FireworksOverlayHandle, { active: boolean }>(
  ({ active }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const rocketsRef = useRef<OverlayRocket[]>([]);
    const particlesRef = useRef<OverlayParticle[]>([]);

    const explodeAt = (x: number, y: number, primaryColor: string) => {
      audio.sfxExplosion();
      const palette = [
        primaryColor,
        '#ffffff',
        '#ffe047',
        BRIGHT_COLORS[Math.floor(Math.random() * BRIGHT_COLORS.length)],
      ];

      // Dense pixel-star ring explosion
      const count = 34;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
        const speed = 130 + Math.random() * 240;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          size: i % 3 === 0 ? 7 : 5,
          color: palette[i % palette.length],
          life: 0.95 + Math.random() * 0.75,
          maxLife: 1.7,
          gravity: 155,
          kind: i % 4 === 0 ? 'star' : 'spark',
          spin: Math.random() * Math.PI * 2,
        });
      }

      // Bright fluttering pixel confetti bursting right in front of the scroll
      for (let i = 0; i < 18; i++) {
        const ang = Math.random() * Math.PI * 2;
        const speed = 80 + Math.random() * 190;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 90,
          size: 8 + Math.random() * 4,
          color: BRIGHT_COLORS[Math.floor(Math.random() * BRIGHT_COLORS.length)],
          life: 1.8 + Math.random() * 1.1,
          maxLife: 2.9,
          gravity: 120,
          kind: 'confetti',
          spin: Math.random() * Math.PI * 2,
        });
      }
    };

    const launchMassiveSalvo = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      audio.unlock();

      // Immediate giant center-flanking bursts directly over the scroll edges & center!
      const instantPoints = [
        [w * 0.22, h * 0.26],
        [w * 0.78, h * 0.24],
        [w * 0.5, h * 0.18],
      ];
      instantPoints.forEach(([px, py], i) => {
        explodeAt(px, py, BRIGHT_COLORS[(i * 2) % BRIGHT_COLORS.length]);
      });

      // Plus 6 soaring rockets staggered across the viewport
      for (let i = 0; i < 6; i++) {
        window.setTimeout(() => {
          const rx = w * (0.12 + Math.random() * 0.76);
          const color = BRIGHT_COLORS[Math.floor(Math.random() * BRIGHT_COLORS.length)];
          audio.sfxRocket();
          rocketsRef.current.push({
            x: rx,
            y: h + 12,
            vx: (Math.random() - 0.5) * 60,
            vy: -(620 + Math.random() * 240),
            targetY: h * (0.14 + Math.random() * 0.42),
            color,
            size: 6,
          });
        }, i * 110);
      }
    };

    useImperativeHandle(ref, () => ({
      launchMassiveSalvo,
    }));

    useEffect(() => {
      if (!active) {
        rocketsRef.current = [];
        particlesRef.current = [];
        return;
      }

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      window.addEventListener('resize', resize);

      let raf = 0;
      let last = performance.now();

      const frame = (ts: number) => {
        const dt = Math.max(0, Math.min(0.05, (ts - last) / 1000));
        last = ts;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.imageSmoothingEnabled = false;

        // Rockets
        const rockets = rocketsRef.current;
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.x += r.vx * dt;
          r.y += r.vy * dt;

          // Bright pixel rocket & trail
          ctx.fillStyle = r.color;
          ctx.fillRect(Math.round(r.x - r.size / 2), Math.round(r.y - r.size), r.size, r.size * 2);
          ctx.fillStyle = '#fff9d6';
          ctx.fillRect(Math.round(r.x - 2), Math.round(r.y + r.size), 4, 8);

          if (r.y <= r.targetY) {
            explodeAt(r.x, r.y, r.color);
            rockets.splice(i, 1);
          }
        }

        // Particles
        const particles = particlesRef.current;
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life -= dt;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          p.vy += p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.spin += dt * 8;
          if (p.kind === 'confetti') {
            p.vx *= 0.985;
          } else {
            p.vx *= 0.97;
          }

          const alpha = Math.max(0, Math.min(1, (p.life / p.maxLife) * 1.45));
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          const s = Math.round(p.size);
          const px = Math.round(p.x - s / 2);
          const py = Math.round(p.y - s / 2);

          if (p.kind === 'star') {
            ctx.fillRect(px, py - s, s, s * 3);
            ctx.fillRect(px - s, py, s * 3, s);
          } else if (p.kind === 'confetti') {
            const h = Math.max(2, Math.round(s * (0.35 + Math.abs(Math.cos(p.spin)) * 0.65)));
            ctx.fillRect(px, py, s, h);
          } else {
            ctx.fillRect(px, py, s, s);
          }
        }
        ctx.globalAlpha = 1;

        raf = window.requestAnimationFrame(frame);
      };

      raf = window.requestAnimationFrame(frame);
      return () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
      };
    }, [active]);

    if (!active) return null;

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-screen h-screen z-[100] pointer-events-none pixelated"
      />
    );
  }
);

FireworksOverlay.displayName = 'FireworksOverlay';
