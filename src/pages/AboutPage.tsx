import { useEffect, useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import portrait from '../assets/portrait.webp';
import { BrushWord, type BrushHandle } from '../components/Brush';
import { GooWord } from '../components/Goo';
import { Arrow, Br, ButtonLink, FadeUp, Headline } from '../components/ui';
import { EXPERIENCE, LINKS, NUMBERS, TOOLS } from '../data/site';
import { reducedMotion, useInView } from '../lib/motion';

/** Portrait that gets tagged once it is on screen. */
function Portrait() {
  const box = useRef<HTMLDivElement>(null);
  const tag = useRef<BrushHandle>(null);
  const seen = useInView(box, '0px 0px -30% 0px', true);
  useEffect(() => {
    if (!seen) return;
    if (reducedMotion()) {
      tag.current?.draw(0, 1);
      return;
    }
    const ink = { p: 0 };
    const tween = gsap.to(ink, { p: 1, duration: 1.15, delay: 0.35, ease: 'power1.inOut', onUpdate: () => tag.current?.draw(0, ink.p) });
    return () => {
      tween.kill();
    };
  }, [seen]);
  return (
    <div ref={box} className="relative">
      <div className="duotone overflow-hidden rounded-[max(8px,0.6vw)]" style={{ '--tone': '#ff00ff' } as CSSProperties}>
        <img src={portrait} alt="Portrait of Usama Raheem" width={600} height={618} className="aspect-[4/5] w-full object-cover object-[50%_30%]" />
      </div>
      <BrushWord ref={tag} text="Usama" seed={21} color="#fff000" className="absolute bottom-[4%] left-1/2 w-[92%] -translate-x-1/2 -rotate-[7deg] overflow-visible" />
    </div>
  );
}

function Table({ title, rows }: { title: string; rows: { lead: string; main?: string; note: string }[] }) {
  return (
    <section className="grid gap-y-6 pt-[clamp(80px,8.5vw,200px)] min-[810px]:grid-cols-2">
      <h2 className="h-about !text-left">{title}</h2>
      <dl className="m-0">
        {rows.map((row, i) => (
          <div key={i} className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 border-t border-ink/14 py-[clamp(12px,1vw,24px)] last:border-b min-[810px]:grid-cols-[minmax(5.5em,auto)_1fr]">
            <dt className="text-[clamp(24px,2.2vw,52px)] font-extrabold leading-none tracking-[-0.045em]">{row.lead}</dt>
            <dd className="m-0 text-right text-[clamp(14px,1.02vw,24px)] leading-[1.3] tracking-[-0.01em]">
              {row.main && <span className="block font-semibold">{row.main}</span>}
              <span className="opacity-55">{row.note}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function AboutPage() {
  return (
    <div className="page-top px-[var(--edge)] pb-[clamp(120px,8vw,220px)]">
      <div className="text-center">
        <Headline as="h1" label="Identity and interaction in one clear language." className="h-chapter">
          Identity and interaction <Br />
          in one clear
          <GooWord text="language." overlays={[{ text: 'Voice', color: '#bc35ff' }]} delay={1.4} rest={3.2} />
        </Headline>
        <FadeUp className="mt-[clamp(20px,2vw,44px)]">
          <p className="lead mx-auto max-w-[30em]">Usama Raheem, also known as Usama Art. A graphics and UI/UX designer from Karachi, Pakistan.</p>
        </FadeUp>
      </div>

      <div className="grid items-end gap-8 pt-[clamp(64px,7vw,160px)] min-[810px]:grid-cols-2 min-[810px]:gap-[var(--edge)]">
        <Portrait />
        <FadeUp className="min-[810px]:pl-[clamp(0px,2.4vw,60px)]">
          <div className="space-y-[1em] text-[clamp(18px,1.66vw,40px)] font-[450] leading-[1.34] tracking-[-0.016em]">
            <p>I started with logos, print, social media and packaging, learning how a single composition can carry an entire brand story.</p>
            <p>Then came interfaces: apps, dashboards and landing pages, where that visual instinct had to become something people can use.</p>
            <p>Today I work across both, for business owners and solo entrepreneurs who want one designer for the whole picture.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            <ButtonLink to="#/contact" size="lg" accent="#ff00ff">
              Work with me <Arrow />
            </ButtonLink>
            <ButtonLink href={LINKS.behance} size="lg" accent="#1878ff" aria-label="Behance profile, opens in a new tab">
              Behance <Arrow />
            </ButtonLink>
          </div>
        </FadeUp>
      </div>

      <Table title="In numbers" rows={NUMBERS.map((n) => ({ lead: n.value, note: n.label }))} />
      <Table title="Experience" rows={EXPERIENCE.map((e) => ({ lead: e.year, main: e.place, note: e.role }))} />

      <section className="grid gap-y-6 pt-[clamp(80px,8.5vw,200px)] min-[810px]:grid-cols-2">
        <h2 className="h-about !text-left">Toolkit</h2>
        <ul className="m-0 flex list-none flex-wrap content-start gap-1.5 p-0">
          {TOOLS.map((tool) => (
            <li key={tool} className="mono flex h-[clamp(38px,3vw,66px)] items-center rounded-[6px] bg-ink/10 px-4">
              {tool}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
