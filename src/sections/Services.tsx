import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { GooWord } from '../components/Goo';
import { Arrow, Br, ButtonLink, FadeUp, Headline } from '../components/ui';
import { LINKS, SERVICES } from '../data/site';
import { clamp, reducedMotion, useFrame, useInView } from '../lib/motion';
import { cn } from '../utils/cn';
import { ServiceArt } from './ServiceArt';

/** `--pin` is a registered length, so it reads back in pixels. */
const readPin = (el: Element) => parseFloat(getComputedStyle(el).getPropertyValue('--pin')) || 140;

export function Services() {
  const stack = useRef<HTMLDivElement>(null);
  const near = useInView(stack, '300px');
  const [flat, setFlat] = useState(false);

  // Only pin the cards when a whole card fits on screen.
  useEffect(() => {
    const check = () => {
      const card = stack.current?.querySelector<HTMLElement>('.svc-card');
      if (!card || !stack.current) return;
      const pin = readPin(stack.current);
      stack.current.style.setProperty('--card-h', `${card.offsetHeight}px`);
      setFlat(reducedMotion() || pin + card.offsetHeight > window.innerHeight + (window.innerWidth < 810 ? 120 : 24));
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Cards shrink a touch for every card that lands on top of them.
  useFrame(() => {
    const el = stack.current;
    if (!el) return;
    const slots = Array.from(el.querySelectorAll<HTMLElement>('.svc-slot'));
    const pin = readPin(el);
    const tops = slots.map((slot) => slot.getBoundingClientRect().top);
    const height = slots[0]?.offsetHeight ?? 1;
    slots.forEach((slot, i) => {
      let depth = 0;
      for (let j = i + 1; j < slots.length; j++) depth += clamp(1 - (tops[j] - pin) / height);
      const ease = 1 - Math.pow(0.7, depth);
      const card = slot.firstElementChild as HTMLElement;
      card.style.transform = depth > 0.001 ? `translate3d(0, ${(-ease * 38).toFixed(2)}px, 0) scale(${(1 - ease * 0.13).toFixed(4)})` : '';
    });
  }, near && !flat);

  useEffect(() => {
    if (flat) stack.current?.querySelectorAll<HTMLElement>('.svc-card').forEach((card) => (card.style.transform = ''));
  }, [flat]);

  return (
    <section id="s-services" data-scene="dark" className="svc pb-[var(--tail)] pt-[clamp(96px,11vw,260px)]">
      <div className="px-5 text-center">
        <Headline label="Capabilities shaped to scale with ambition." className="h-chapter">
          Capabilities shaped <Br />
          to scale with
          <GooWord text="ambition." overlays={[{ text: 'You', color: '#0fe646' }]} delay={1.2} rest={3.4} />
        </Headline>
        <FadeUp className="mt-[clamp(20px,2vw,44px)]">
          <p className="lead mx-auto max-w-[28em]">From high-converting landing pages to complete brand identity systems.</p>
        </FadeUp>
      </div>

      <div ref={stack} className={cn('svc-stack mt-[var(--label-gap)]', flat && 'svc-flat')}>
        <h3 className="svc-label mono text-center">[ What I do ]</h3>
        {SERVICES.map((service, i) => (
          <div key={service.id} className="svc-slot">
            <article className="svc-card" style={{ '--svc': service.color } as CSSProperties}>
              <h4 className="svc-name">
                <span>{String(i + 1).padStart(2, '0')}</span>
                <span>{service.title}</span>
              </h4>
              <div className="svc-copy">
                <p className="svc-desc">{service.description}</p>
                <div className="w-full">
                  <h5 className="mono m-0 mb-2.5 !text-[max(11px,0.78vw)]">{service.listLabel}</h5>
                  <ul className="svc-list">
                    {service.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-wrap gap-2" style={{ '--ink': '#000', '--bg': '#fff' } as CSSProperties}>
                  <ButtonLink to={`#/contact?service=${service.id}`} accent={service.color === '#ffffff' ? '#ff00ff' : '#ffffff'}>
                    Start here <Arrow />
                  </ButtonLink>
                  {service.id === 'landing' && (
                    <ButtonLink href={LINKS.hire} accent="#ffffff" aria-label="Hire on Behance, opens in a new tab">
                      Hire on Behance <Arrow />
                    </ButtonLink>
                  )}
                </div>
              </div>
              <ServiceArt id={service.id} />
            </article>
          </div>
        ))}
        {!flat && <div className="h-[14svh]" aria-hidden="true" />}
      </div>
    </section>
  );
}
