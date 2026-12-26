import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { GooWord } from '../components/Goo';
import { Arrow, Link, onImageError } from '../components/ui';
import { coverSet, coverSrc, projectById } from '../data/projects';
import { reducedMotion, useFrame, useInView, useReveal } from '../lib/motion';
import { Spray } from '../lib/spray';
import { cn } from '../utils/cn';

const COLORS = ['#ff00ff', '#1878ff', '#fff000', '#0fe646', '#ff4500', '#bc35ff'];
const OVERLAYS = [
  { text: 'Timeless', color: '#1878ff' },
  { text: 'Distinct', color: '#0fe646' },
  { text: 'Purposeful', color: '#bc35ff' },
];
const CARDS = [
  { project: projectById(1), focus: '50% 30%' },
  { project: projectById(13), focus: '50% 42%' },
  { project: projectById(5), focus: '60% 70%' },
  { project: projectById(16), focus: '50% 62%' },
];

function Word({ i, children }: { i: number; children: ReactNode }) {
  return (
    <span className="wm">
      <span className="wi" style={{ '--i': i } as CSSProperties}>
        {children}
      </span>
    </span>
  );
}

function FeaturedCard() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % CARDS.length), 3600);
    return () => window.clearInterval(id);
  }, []);
  const { project } = CARDS[index];
  return (
    <Link to={`#/project/${project.slug}`} className="hero-card fade group" style={{ '--i': 9 } as CSSProperties} aria-label={`Featured project: ${project.title}`}>
      <span className="relative block aspect-video overflow-hidden rounded-[4px] bg-ink/10">
        {CARDS.map(({ project: p, focus }, i) => (
          <img
            key={p.id}
            src={coverSrc(p)}
            srcSet={coverSet(p)}
            sizes="22vw"
            alt=""
            onError={onImageError}
            className={cn('absolute inset-0 h-full w-full object-cover transition-opacity duration-700', i === index ? 'opacity-100' : 'opacity-0')}
            style={{ objectPosition: focus }}
          />
        ))}
      </span>
      <span className="mt-[0.7em] flex items-start justify-between gap-3 text-[clamp(13px,1.03vw,22px)] leading-[1.28] tracking-[-0.012em]">
        <span className="grid min-w-0 flex-1">
          {CARDS.map(({ project: p }, i) => (
            <span key={p.id} className={cn('col-start-1 row-start-1 min-w-0 transition-opacity duration-500', i === index ? 'opacity-100' : 'opacity-0')}>
              <span className="block truncate font-bold">{p.title}</span>
              <span className="block truncate opacity-50">{p.tagline}</span>
            </span>
          ))}
        </span>
        <Arrow className="mt-[0.3em] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

export function Hero({ ready }: { ready: boolean }) {
  const root = useReveal<HTMLElement>(ready);
  const canvas = useRef<HTMLCanvasElement>(null);
  const spray = useRef<Spray | null>(null);
  const paint = useRef({ down: false, count: 0, idle: 99 });
  const inView = useInView(root);
  const [armed] = useState(() => !reducedMotion());

  useEffect(() => {
    if (!canvas.current) return;
    const s = new Spray(canvas.current);
    s.size = 20;
    spray.current = s;
    const onResize = () => s.resize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Paint stays wet for a few seconds, then evaporates.
  useFrame((dt) => {
    const p = paint.current;
    if (p.idle > 9) return;
    p.idle = p.down ? 0 : p.idle + dt;
    spray.current?.tick(p.down);
    if (p.idle > 4.5) spray.current?.fade(0.045);
    if (p.idle > 8.5) spray.current?.clear();
  }, inView);

  const point = (e: PointerEvent) => {
    const box = canvas.current?.getBoundingClientRect();
    return [e.clientX - (box?.left ?? 0), e.clientY - (box?.top ?? 0)] as const;
  };
  const stop = () => {
    paint.current.down = false;
    spray.current?.end();
  };

  return (
    <section
      ref={root}
      id="s-top"
      data-scene="light"
      className={cn('hero spray-cursor', armed && 'rv-arm')}
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse' || e.button || (e.target as Element).closest('a, button') || !spray.current) return;
        const p = paint.current;
        spray.current.color = COLORS[p.count++ % COLORS.length];
        p.down = true;
        p.idle = 0;
        e.currentTarget.setPointerCapture(e.pointerId);
        spray.current.begin(...point(e));
      }}
      onPointerMove={(e) => paint.current.down && spray.current?.move(...point(e))}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 z-[2] h-full w-full" aria-hidden="true" />

      <h1 className="hero-title h-hero">
        <span className="sr-only">Designed to feel effortless.</span>
        <span aria-hidden="true">
          <span className="hero-line">
            <Word i={0}>Designed</Word>
          </span>
          <span className="hero-line">
            <Word i={2}>to</Word> <Word i={3}>feel</Word>
          </span>
          <span className="hero-line">
            <Word i={5}>
              <GooWord text="Effortless." overlays={OVERLAYS} play={ready} delay={1.7} />
            </Word>
          </span>
        </span>
      </h1>

      <p className="hero-desc fade" style={{ '--i': 7 } as CSSProperties}>
        Usama Raheem is an independent graphics &amp; UI/UX designer in Karachi, Pakistan.
      </p>
      <p className="hero-hint mono fade" aria-hidden="true">
        [ Hold &amp; drag to spray ]
      </p>
      <FeaturedCard />
    </section>
  );
}
