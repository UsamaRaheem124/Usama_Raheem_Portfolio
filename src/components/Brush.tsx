import { useEffect, useImperativeHandle, useMemo, useRef, type CSSProperties, type ReactNode, type Ref } from 'react';
import { gsap } from 'gsap';
import { buildUnderline, buildWord, getLogo, strokePath, strokeWindow } from '../lib/brush';
import { reducedMotion, useInView } from '../lib/motion';

export interface BrushHandle {
  /** Shows the part of the word painted between `from` and `to` (0–1). */
  draw: (from: number, to: number) => void;
}

interface BrushWordProps {
  text: string;
  color?: string;
  seed?: number;
  /** Start fully painted. */
  drawn?: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<BrushHandle>;
}

export function BrushWord({ text, color = 'currentColor', seed = 7, drawn = false, className, style, ref }: BrushWordProps) {
  const word = useMemo(() => buildWord(text, { seed }), [text, seed]);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const cache = useRef<string[]>([]);

  useImperativeHandle(
    ref,
    () => ({
      draw(from, to) {
        word.strokes.forEach((stroke, i) => {
          const [a, b] = strokeWindow(stroke, from, to);
          const key = `${a.toFixed(3)} ${b.toFixed(3)}`;
          if (cache.current[i] === key) return;
          cache.current[i] = key;
          paths.current[i]?.setAttribute('d', strokePath(stroke, a, b));
        });
      },
    }),
    [word],
  );

  return (
    <svg viewBox={word.viewBox} className={className} style={{ ...style, aspectRatio: `${word.width} / ${word.height}`, '--ratio': (word.width / word.height).toFixed(3) } as CSSProperties} fill={color} aria-hidden="true">
      {word.strokes.map((stroke, i) => (
        <path
          key={i}
          ref={(el) => {
            paths.current[i] = el;
          }}
          d={drawn ? strokePath(stroke) : undefined}
        />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ Logo */

export interface LogoHandle {
  set: (variant: number) => void;
}

/** The USAMA. wordmark. `loop` keeps repainting it, `hover` does so under the cursor. */
export function BrushLogo({ className, loop = false, hover = false, ref }: { className?: string; loop?: boolean; hover?: boolean; ref?: Ref<LogoHandle> }) {
  const { variants, viewBox, ratio } = useMemo(getLogo, []);
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const timer = useRef(0);
  const visible = useInView(svg);
  const set = (i: number) => path.current?.setAttribute('d', variants[i % variants.length].d);

  useImperativeHandle(ref, () => ({ set }));

  useEffect(() => {
    if (!loop || !visible || reducedMotion()) return;
    let i = 0;
    const id = window.setInterval(() => set(++i), 420);
    return () => window.clearInterval(id);
  });

  const start = () => {
    if (!hover || reducedMotion()) return;
    let i = 0;
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => set(++i), 95);
  };
  const stop = () => {
    window.clearInterval(timer.current);
    if (hover) set(0);
  };
  useEffect(() => () => window.clearInterval(timer.current), []);

  return (
    <svg ref={svg} viewBox={viewBox} className={className} style={{ aspectRatio: ratio, overflow: 'visible' }} fill="currentColor" aria-hidden="true" onPointerEnter={start} onPointerLeave={stop}>
      <path ref={path} d={variants[0].d} />
    </svg>
  );
}

/* ------------------------------------------------------------- Underline */

/** Words with a painted underline that pulls itself across on entry. */
export function Mark({ children, color, seed = 3, length = 520 }: { children: ReactNode; color: string; seed?: number; length?: number }) {
  const line = useMemo(() => buildUnderline(length, seed), [length, seed]);
  const box = useRef<HTMLSpanElement>(null);
  const path = useRef<SVGPathElement>(null);
  const seen = useInView(box, '0px 0px -18% 0px', true);

  useEffect(() => {
    const el = path.current;
    if (!el) return;
    if (reducedMotion()) {
      el.setAttribute('d', strokePath(line.strokes[0]));
      return;
    }
    if (!seen) return;
    const state = { p: 0 };
    const tween = gsap.to(state, {
      p: 1,
      duration: 0.85,
      delay: 0.55 + (seed % 3) * 0.2,
      ease: 'power2.inOut',
      onUpdate: () => el.setAttribute('d', strokePath(line.strokes[0], 0, state.p)),
    });
    return () => {
      tween.kill();
    };
  }, [seen, line, seed]);

  return (
    <span ref={box} className="mark">
      {children}
      <svg viewBox={line.viewBox} preserveAspectRatio="none" fill={color} aria-hidden="true">
        <path ref={path} d={strokePath(line.strokes[0])} style={{ transition: 'none' }} />
      </svg>
    </span>
  );
}

/** Small static stroke, used under navigation labels. */
export function Tick() {
  const line = useMemo(() => buildUnderline(120, 5, 3.6), []);
  return (
    <svg className="tick" viewBox={line.viewBox} preserveAspectRatio="none" fill="currentColor" aria-hidden="true">
      <path d={strokePath(line.strokes[0])} />
    </svg>
  );
}
