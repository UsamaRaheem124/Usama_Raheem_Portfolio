import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { BrushLogo, type LogoHandle } from './Brush';

const SEEN = 'usama-intro';

/** The intro plays once per visit and never on deep links. */
export function shouldPlayIntro() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.location.hash.length > 2) return false;
  try {
    return !sessionStorage.getItem(SEEN);
  } catch {
    return true;
  }
}

const FLICKER = [1, 0, 3, 2, 0, 4, 6, 0, 5, 1, 3, 0, 2, 6, 5, 0];

/** The wordmark repaints itself, then an ink blot floods the screen white. */
export function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const logo = useRef<LogoHandle>(null);
  const actions = useRef({ onReveal, onDone });
  const timeline = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    actions.current = { onReveal, onDone };
  });

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) {
      actions.current.onReveal();
      actions.current.onDone();
      return;
    }
    const w = (el.width = window.innerWidth);
    const h = (el.height = window.innerHeight);
    const reach = Math.hypot(w, h) * 0.6;
    const drops = Array.from({ length: 11 }, (_, i) => ({
      angle: (i / 11) * Math.PI * 2 + Math.random() * 0.5,
      dist: 0.75 + Math.random() * 0.6,
      size: 0.1 + Math.random() * 0.16,
      lag: Math.random() * 0.25,
    }));
    const phase = Math.random() * 6;

    const blob = { p: 0 };
    const draw = () => {
      const { p } = blob;
      ctx.clearRect(0, 0, w, h);
      if (p <= 0) return;
      ctx.fillStyle = '#fff';
      const r = p * reach;
      const wobble = 0.32 * (1 - p) + 0.03;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const a = (i / 140) * Math.PI * 2;
        const n = Math.sin(a * 3 + phase + p * 2) * 0.5 + Math.sin(a * 5 - phase * 1.7) * 0.32 + Math.sin(a * 9 + phase * 2.3 - p * 3) * 0.2;
        const k = r * (1 + n * wobble);
        ctx.lineTo(w / 2 + Math.cos(a) * k * 1.12, h / 2 + Math.sin(a) * k);
      }
      ctx.fill();
      for (const d of drops) {
        const q = Math.max(0, p - d.lag * 0.4);
        if (!q) continue;
        ctx.beginPath();
        ctx.arc(w / 2 + Math.cos(d.angle) * reach * q * d.dist * 1.25, h / 2 + Math.sin(d.angle) * reach * q * d.dist * 1.1, reach * d.size * q, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tl = gsap.timeline();
    timeline.current = tl;
    FLICKER.forEach((variant, i) => tl.call(() => logo.current?.set(variant), [], 0.12 + i * 0.1));
    tl.to(blob, { p: 1.12, duration: 0.95, ease: 'power2.in', onUpdate: draw }, '+=0.16');
    tl.call(() => {
      try {
        sessionStorage.setItem(SEEN, '1');
      } catch {
        /* Private mode: the intro simply plays again next time. */
      }
      actions.current.onReveal();
    });
    tl.call(() => actions.current.onDone(), [], '+=0.05');

    const skip = (e: KeyboardEvent) => e.key === 'Escape' && tl.timeScale(8);
    window.addEventListener('keydown', skip);
    return () => {
      window.removeEventListener('keydown', skip);
      tl.kill();
    };
  }, []);

  return (
    <div ref={root} className="fixed inset-0 z-[100] bg-black text-white" onPointerDown={() => timeline.current?.timeScale(6)} aria-hidden="true">
      <div className="absolute left-1/2 top-1/2 w-[clamp(190px,20vw,440px)] -translate-x-1/2 -translate-y-1/2">
        <BrushLogo ref={logo} className="w-full" />
      </div>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
