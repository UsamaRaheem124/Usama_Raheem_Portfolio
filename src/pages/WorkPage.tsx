import { useState } from 'react';
import { GooWord } from '../components/Goo';
import { Br, FadeUp, Headline, Link, onImageError } from '../components/ui';
import { COVER_RATIO, coverSet, coverSrc, PROJECTS, type Category } from '../data/projects';
import { cn } from '../utils/cn';

type Filter = 'All' | Category;
const FILTERS: Filter[] = ['All', 'Web', 'App', 'Branding', 'Portfolio'];

/** Column spans on a six-column grid. Every row adds up to six. */
const RHYTHM = [3, 3, 2, 2, 2, 4, 2, 2, 2, 2, 2, 4, 3, 3, 2, 2, 2, 4, 2, 2, 2, 2, 2, 2, 2];
const SPAN: Record<number, string> = { 2: 'min-[810px]:col-span-2', 3: 'min-[810px]:col-span-3', 4: 'min-[810px]:col-span-4' };
const SIZES: Record<number, string> = { 2: '32vw', 3: '49vw', 4: '65vw' };

export function WorkPage() {
  const [filter, setFilter] = useState<Filter>('All');
  const list = filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
  const spanOf = (i: number) => {
    if (filter === 'All') return RHYTHM[i] ?? 2;
    return list.length === 1 ? 4 : list.length % 3 === 1 && i < 4 ? 3 : 2;
  };

  return (
    <div className="page-top px-[var(--edge)] pb-[clamp(120px,9vw,240px)]">
      <div className="text-center">
        <Headline as="h1" label={`All ${PROJECTS.length} projects.`} className="h-chapter !text-[clamp(40px,11.5vw,84px)] min-[810px]:!text-[clamp(64px,6.5vw,160px)]">
          All {PROJECTS.length} <Br from="all" />
          <GooWord
            text="projects."
            delay={1.3}
            overlays={[
              { text: 'Brands', color: '#ff00ff' },
              { text: 'Apps', color: '#1878ff' },
              { text: 'Sites', color: '#0fe646' },
            ]}
          />
        </Headline>
        <FadeUp className="mt-[clamp(20px,2vw,44px)]">
          <p className="lead mx-auto max-w-[29em]">Every published piece from 2023 to today, from the first flyer to this year’s product work.</p>
        </FadeUp>
      </div>

      <div className="mb-[clamp(24px,2.4vw,52px)] mt-[clamp(56px,6vw,140px)] flex flex-wrap justify-center gap-1.5" role="group" aria-label="Filter projects">
        {FILTERS.map((name) => {
          const count = name === 'All' ? PROJECTS.length : PROJECTS.filter((p) => p.category === name).length;
          const on = filter === name;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(name)}
              className={cn('mono flex h-9 items-center gap-2 rounded-[6px] px-3.5 transition-colors duration-200', on ? 'bg-ink text-bg' : 'bg-ink/5 hover:bg-ink/10')}
            >
              {name} <span className="opacity-50">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-x-[clamp(10px,1.25vw,28px)] gap-y-[clamp(36px,3.8vw,90px)] min-[560px]:grid-cols-2 min-[810px]:grid-cols-6">
        {list.map((project, i) => {
          const span = spanOf(i);
          return (
            <Link key={project.id} to={`#/project/${project.slug}`} className={cn('group block', SPAN[span])}>
              <span className="block overflow-hidden rounded-[max(8px,0.5vw)] bg-ink/5 outline outline-1 -outline-offset-1 outline-ink/8 transition-[border-radius] duration-400 ease-out group-hover:rounded-[max(20px,2vw)]" style={{ aspectRatio: COVER_RATIO }}>
                <img
                  src={coverSrc(project)}
                  srcSet={coverSet(project)}
                  sizes={`(min-width: 810px) ${SIZES[span]}, (min-width: 560px) 50vw, 100vw`}
                  alt={`${project.title} cover`}
                  loading={i < 4 ? 'eager' : 'lazy'}
                  decoding="async"
                  onError={onImageError}
                  className="h-full w-full object-cover"
                />
              </span>
              <span className="mt-3.5 flex items-start justify-between gap-4 text-[clamp(15.5px,1.1vw,26px)] leading-[1.28] tracking-[-0.012em]">
                <span>
                  <span className="block font-bold">{project.title}</span>
                  <span className="block opacity-50">{project.tagline}</span>
                </span>
                <span className="mono shrink-0 pt-[0.2em] opacity-50">{project.year}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
