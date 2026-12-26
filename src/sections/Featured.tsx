import type { CSSProperties } from 'react';
import { DragTrack } from '../components/DragTrack';
import { GooWord } from '../components/Goo';
import { Arrow, Br, ButtonLink, FadeUp, Headline, Link, onImageError } from '../components/ui';
import { boardSrc, projectById, PROJECTS } from '../data/projects';
import { navigate } from '../lib/router';

interface Slide {
  file: string;
  /** width / height of the crop */
  r: number;
  alt: string;
  focus?: string;
}

const WIDE = 16 / 9;
const TALL = 4 / 5;
const TOP = '50% 0%';

const ROWS: { id: number; slides: Slide[] }[] = [
  {
    id: 2,
    slides: [
      { file: 'ad2185243289143.697e6e6d9b422.jpg', r: WIDE, alt: 'Pro Commerce Solutions point of sale on a tablet and terminal' },
      { file: '873296243289143.697e6e6d973c0.jpg', r: TALL, alt: 'School Management System case study cover', focus: TOP },
      { file: 'f4416e243289143.697e6e6d98ab4.jpg', r: WIDE, alt: 'LexiInTake legal intake app held in a hand' },
      { file: '76e94b243289143.697e6e6d9bb56.jpg', r: TALL, alt: 'Digital payment landing page for Pro Commerce Solutions', focus: TOP },
      { file: 'fe9af5243289143.697e6e6d999ce.jpg', r: WIDE, alt: 'Pro Commerce Solutions dashboard on a tablet stand' },
      { file: '31d790243289143.697e6e6d95b1a.jpg', r: TALL, alt: 'LexiInTake typography and colour board' },
      { file: '98c0bd243289143.697e6e6d9a280.jpg', r: TALL, alt: 'Bridgecor job board landing page', focus: TOP },
      { file: 'cf0bf1243289143.697f89f8d2fad.jpg', r: WIDE, alt: 'UI/UX Portfolio 2026 cover' },
    ],
  },
  {
    id: 19,
    slides: [
      { file: 'af1b51175190163.64af23898396c.jpg', r: WIDE, alt: 'Cafe Biblio stationery set on black' },
      { file: '8260a3175190163.64af238988b52.jpg', r: TALL, alt: 'Event posters' },
      { file: 'ed9044175190163.64af23898d714.jpg', r: WIDE, alt: 'Jennifer’s Heaven business cards' },
      { file: '84627e175190163.64af238987c27.jpg', r: TALL, alt: 'Don’t Give Up T-shirt and poster design' },
      { file: '1a6e34175190163.64af23898651f.jpg', r: WIDE, alt: 'A wall of business and event posters' },
      { file: '154009175190163.64af238981fdb.jpg', r: 1400 / 1117, alt: 'Homemade Food social media posts' },
      { file: 'ab46d6175190163.64af238981487.jpg', r: WIDE, alt: 'Beauty salon flyers' },
      { file: 'fb6c76175190163.64af23898f1de.jpg', r: 1400 / 987, alt: 'Clothes store social media posts' },
      { file: 'b83c8d175190163.64af23898c8cf.jpg', r: WIDE, alt: 'Business cards for Dawlance and Cafe Biblio' },
    ],
  },
  {
    id: 3,
    slides: [
      { file: 'a4b291231095315.688283453142f.png', r: 1.5, alt: 'Social media campaign shown on a phone' },
      { file: 'c9f04e231095315.6882834531e32.png', r: 1.5, alt: 'YouTube thumbnail designs' },
      { file: 'd9ec80231095315.6882834530ca2.png', r: 1.5, alt: 'Logofolio: a grid of brand marks' },
      { file: 'fe485b231095315.6882834532d79.png', r: 1.5, alt: 'Branding across cards, bags, caps and cups' },
      { file: 'f54e75231095315.688283453192f.png', r: 1.5, alt: 'Social media post designs' },
      { file: 'a5c9bc231095315.6882834532316.png', r: 1.5, alt: 'Brand history board with client logos' },
    ],
  },
  {
    id: 23,
    slides: [
      { file: '60e79b165824917.640e53eb9bb7c.png', r: 1, alt: 'Neon sign lettering in a glowing circle' },
      { file: '2e35fa165824917.640e53eb9987c.png', r: 1.5, alt: 'DARK, a jewelled wordmark' },
      { file: 'bc1977165824917.640e53eb983cd.png', r: 1400 / 963, alt: 'Michelle Gobeil artist logo in glitter' },
      { file: '8e1e39165824917.640e53eb9cbdf.png', r: 1400 / 912, alt: 'Gold dust lettering on purple' },
      { file: 'aa58c7165824917.640e53eb9aa2d.png', r: 1.4, alt: 'Honey artist logo in gold' },
    ],
  },
];

export function Featured() {
  return (
    <section id="s-work" data-scene="light" className="pb-[var(--tail)] pt-[clamp(96px,11vw,260px)]">
      <div className="px-5 text-center">
        <Headline label="From first sketch to final pixel." className="h-chapter">
          From first sketch <Br />
          to final
          <GooWord text="Pixel." overlays={[{ text: 'Print', color: '#ff00ff' }]} delay={1.2} rest={3.4} />
        </Headline>
        <FadeUp className="mt-[clamp(20px,2vw,44px)]">
          <p className="lead mx-auto max-w-[28em]">A curated showcase of branding, web interfaces and mobile app experiences.</p>
        </FadeUp>
      </div>

      <h3 className="mono mb-7 mt-[var(--label-gap)] text-center">[ Featured work ]</h3>

      {ROWS.map(({ id, slides }) => {
        const project = projectById(id);
        const to = `#/project/${project.slug}`;
        return (
          <article key={id} className="row">
            <header className="row-info">
              <h4 className="m-0 text-[clamp(18px,1.32vw,30px)] font-semibold leading-[1.1] tracking-[-0.018em]">
                <Link to={to}>{project.title}</Link>
              </h4>
              <p className="m-0 text-[clamp(15px,1.18vw,27px)] leading-[1.2] tracking-[-0.01em] opacity-50 max-[809px]:col-start-1 max-[809px]:row-start-2 min-[810px]:text-center">{project.tagline}</p>
              <ButtonLink to={to} size="chip" className="justify-self-end" accent="#fff000" aria-label={`View case: ${project.title}`}>
                View case
              </ButtonLink>
            </header>
            <DragTrack label={`${project.title} gallery`} gap="max(5px, 0.42vw)" inset="var(--edge)">
              {(copy) =>
                slides.map((slide) => (
                  <div key={slide.file} className="slide" style={{ '--r': slide.r } as CSSProperties} onClick={() => navigate(to)}>
                    <img
                      src={boardSrc(slide.file)}
                      alt={copy ? '' : slide.alt}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      onError={onImageError}
                      className="h-full w-full object-cover"
                      style={{ objectPosition: slide.focus }}
                    />
                  </div>
                ))
              }
            </DragTrack>
          </article>
        );
      })}

      <div className="mt-[clamp(36px,3.6vw,84px)] flex justify-center">
        <ButtonLink to="#/work" size="lg" accent="#0fe646">
          View all {PROJECTS.length} projects <Arrow />
        </ButtonLink>
      </div>
    </section>
  );
}
