import { Fragment, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { Mark } from '../components/Brush';
import { DragTrack } from '../components/DragTrack';
import { Arrow, Br, ButtonLink, FadeUp, Headline, onImageError } from '../components/ui';
import { boardSrc, coverSrc, projectById } from '../data/projects';
import { BRANDS, STATS } from '../data/site';
import { damp, reducedMotion, useFrame, useInView } from '../lib/motion';

const PREVIEWS = [
  { src: boardSrc('af1b51175190163.64af23898396c.jpg'), ratio: 1400 / 788 },
  { src: coverSrc(projectById(16)), ratio: 808 / 632 },
  { src: boardSrc('1cf215224587963.680e06d65c8b0.png'), ratio: 1400 / 813 },
];

function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, '0px 0px -10% 0px', true);
  useEffect(() => {
    const el = ref.current;
    if (!el || !seen || reducedMotion()) return;
    const n = { v: 0 };
    const tween = gsap.to(n, { v: value, duration: 1.3, ease: 'power3.out', onUpdate: () => (el.textContent = `${Math.round(n.v)}${suffix}`) });
    return () => {
      tween.kill();
      el.textContent = `${value}${suffix}`;
    };
  }, [seen, value, suffix]);
  return <span ref={ref}>{`${value}${suffix}`}</span>;
}

export function About() {
  const section = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, r: 0 });

  // Hovering an underlined discipline shows a piece of it next to the cursor.
  useFrame((dt) => {
    const p = pos.current;
    const before = p.x;
    p.x = damp(p.x, p.tx, 9, dt);
    p.y = damp(p.y, p.ty, 9, dt);
    p.r = damp(p.r, Math.max(-14, Math.min(14, (p.x - before) * 0.9)), 7, dt);
    if (card.current) card.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -108%) rotate(${p.r}deg)`;
  }, active >= 0);

  const track = (e: PointerEvent, first = false) => {
    const box = section.current?.getBoundingClientRect();
    if (!box) return;
    const p = pos.current;
    p.tx = e.clientX - box.left;
    p.ty = e.clientY - box.top;
    if (first && active < 0) {
      p.x = p.tx;
      p.y = p.ty + 30;
    }
  };
  const discipline = (i: number, color: string, children: ReactNode) => (
    <span
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        track(e, true);
        setActive(i);
      }}
      onPointerMove={(e) => track(e)}
      onPointerLeave={() => setActive(-1)}
    >
      <Mark color={color} seed={i + 3}>
        {children}
      </Mark>
    </span>
  );

  return (
    <section ref={section} id="s-about" data-scene="dark" className="relative overflow-x-clip pb-[var(--tail)] pt-[clamp(48px,8vw,190px)]">
      <div className="relative z-[1] flex flex-col items-center px-5 text-center">
        <p className="mono mb-[clamp(16px,1.3vw,30px)]">On Behance since 2023</p>
        <Headline label="I craft meaningful brand identities, mobile apps and responsive websites." className="h-about max-w-[24em]">
          I craft meaningful <Br />
          <Fragment>{discipline(0, '#ff00ff', 'brand identities')},</Fragment>
          {discipline(1, '#1878ff', 'mobile apps')}
          <Br />
          and
          <Fragment>{discipline(2, '#ff4500', 'responsive websites')}.</Fragment>
        </Headline>
        <FadeUp className="mt-[clamp(22px,2vw,44px)]">
          <p className="lead mx-auto max-w-[30em]">First graphic design. Then UI/UX. Today, I bridge the two with clarity and craft.</p>
        </FadeUp>
        <FadeUp delay={1} className="mt-[clamp(26px,2.4vw,52px)]">
          <ButtonLink to="#/about" size="lg" accent="#1878ff">
            More about me <Arrow />
          </ButtonLink>
        </FadeUp>

        <dl className="mt-[clamp(52px,5vw,110px)] grid grid-cols-2 gap-x-8 gap-y-10 min-[810px]:grid-cols-4 min-[810px]:gap-x-[clamp(28px,3.9vw,90px)]">
          {STATS.map((stat) => (
            <div key={stat.label} className="flex w-[clamp(120px,10vw,220px)] flex-col-reverse items-center justify-end gap-2.5">
              <dt className="text-[clamp(12.5px,0.93vw,20px)] uppercase leading-[1.15] tracking-[-0.012em] opacity-55">{stat.label}</dt>
              <dd className="m-0 text-[clamp(32px,2.6vw,60px)] font-bold leading-none tracking-[-0.045em]">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-[clamp(44px,4.6vw,100px)]">
        <DragTrack label="Brands I have worked with" speed={42} gap="clamp(6px, 0.45vw, 10px)">
          {(copy) =>
            BRANDS.map((brand) => (
              <div key={brand.name} className="logo-tile">
                <span
                  className="logo-ink block"
                  role={copy ? undefined : 'img'}
                  aria-label={copy ? undefined : brand.name}
                  style={{ '--logo': `url("${brand.src}")`, height: `${brand.size * 100}%`, aspectRatio: brand.ratio } as CSSProperties}
                />
              </div>
            ))
          }
        </DragTrack>
      </div>

      <div ref={card} className="pointer-events-none absolute left-0 top-0 z-[2] will-change-transform" aria-hidden="true">
        {PREVIEWS.map((p, i) => (
          <img
            key={p.src}
            src={p.src}
            alt=""
            loading="lazy"
            onError={onImageError}
            className="absolute bottom-0 left-1/2 h-[clamp(140px,16vw,340px)] w-auto max-w-none -translate-x-1/2 rounded-[8px] object-cover transition-[opacity,scale] duration-300"
            style={{ aspectRatio: p.ratio, opacity: active === i ? 1 : 0, scale: active === i ? 1 : 0.86 }}
          />
        ))}
      </div>
    </section>
  );
}
