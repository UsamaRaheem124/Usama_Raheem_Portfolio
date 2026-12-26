import { useEffect, useId, useRef } from 'react';
import { gsap } from 'gsap';
import { reducedMotion } from '../lib/motion';
import { BrushWord, type BrushHandle } from './Brush';

interface Overlay {
  text: string;
  color: string;
}

interface GooWordProps {
  text: string;
  /** Words painted over the melted letters, one after another. */
  overlays: Overlay[];
  play?: boolean;
  /** Seconds before the first melt. */
  delay?: number;
  /** Seconds the clean word rests between loops. */
  rest?: number;
}

/**
 * A word that melts into ink, gets painted over, then sets again.
 * The melt is a blur + alpha threshold; the filter is removed while the word is at rest,
 * so the type stays perfectly crisp.
 */
export function GooWord({ text, overlays, play = true, delay = 1.4, rest = 2.6 }: GooWordProps) {
  const id = `goo${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const root = useRef<HTMLSpanElement>(null);
  const letters = useRef<HTMLSpanElement>(null);
  const blur = useRef<SVGFEGaussianBlurElement>(null);
  const matrix = useRef<SVGFEColorMatrixElement>(null);
  const brushes = useRef<(BrushHandle | null)[]>([]);
  const key = overlays.map((o) => o.text + o.color).join();

  useEffect(() => {
    const box = letters.current;
    if (!play || !box || !root.current || reducedMotion()) return;
    const glyphs = Array.from(box.children) as HTMLElement[];
    const state = { goo: 0 };
    let size = 0;
    let filtered = false;

    const render = (time: number) => {
      const g = state.goo;
      if (g < 0.004) {
        if (filtered) {
          filtered = false;
          box.style.filter = '';
          glyphs.forEach((el) => (el.style.transform = ''));
        }
        return;
      }
      if (!filtered) {
        filtered = true;
        size = parseFloat(getComputedStyle(box).fontSize);
        box.style.filter = `url(#${id})`;
      }
      blur.current?.setAttribute('stdDeviation', (g * size * 0.066).toFixed(2));
      const gain = 1 + 9.5 * Math.min(1, g * 3);
      matrix.current?.setAttribute('values', `1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 ${gain.toFixed(2)} ${(-(gain - 1) * 0.4).toFixed(3)}`);
      glyphs.forEach((el, i) => {
        const y = Math.sin(time * 2.3 + i * 1.35) * 0.085 * g;
        const sx = 1 + (0.1 + Math.sin(time * 1.9 + i * 2.1) * 0.16) * g;
        const sy = 1 - (0.06 + Math.sin(time * 2.1 + i * 1.1) * 0.13) * g;
        el.style.transform = `translate3d(0, ${y.toFixed(3)}em, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      });
    };

    const tl = gsap.timeline({ paused: true, delay, repeat: -1, repeatDelay: rest });
    tl.to(state, { goo: 1, duration: 0.8, ease: 'power2.inOut' });
    overlays.forEach((_, i) => {
      const ink = { from: 0, to: 0 };
      const paint = () => brushes.current[i]?.draw(ink.from, ink.to);
      tl.set(ink, { from: 0, to: 0 });
      tl.to(ink, { to: 1, duration: 0.62, ease: 'power1.inOut', onUpdate: paint }, i === 0 ? '-=0.3' : '+=0.02');
      tl.to(ink, { from: 1, duration: 0.42, ease: 'power1.in', onUpdate: paint, onComplete: () => brushes.current[i]?.draw(1, 1) }, '+=1.05');
    });
    tl.to(state, { goo: 0, duration: 0.75, ease: 'power2.inOut' }, '-=0.22');

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        gsap.ticker.add(render);
        tl.play();
      } else {
        gsap.ticker.remove(render);
        tl.pause();
      }
    });
    io.observe(root.current);

    return () => {
      io.disconnect();
      gsap.ticker.remove(render);
      tl.kill();
      box.style.filter = '';
      glyphs.forEach((el) => (el.style.transform = ''));
      brushes.current.forEach((b) => b?.draw(0, 0));
    };
    // `key` stands in for the overlays array.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, delay, rest, key, id]);

  return (
    <span ref={root} className="goo">
      <svg className="absolute h-0 w-0" aria-hidden="true">
        <filter id={id} x="-12%" y="-45%" width="124%" height="190%" colorInterpolationFilters="sRGB">
          <feGaussianBlur ref={blur} in="SourceGraphic" stdDeviation="0" result="b" />
          <feColorMatrix ref={matrix} in="b" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" />
        </filter>
      </svg>
      <span ref={letters} className="goo-letters">
        {Array.from(text).map((char, i) => (
          <span key={i}>{char}</span>
        ))}
      </span>
      {overlays.map((o, i) => (
        <BrushWord
          key={o.text}
          ref={(handle) => {
            brushes.current[i] = handle;
          }}
          text={o.text}
          color={o.color}
          seed={i * 5 + 4}
          className="goo-brush"
        />
      ))}
    </span>
  );
}
