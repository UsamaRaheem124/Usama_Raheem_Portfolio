import { useEffect, useRef, useState } from 'react';
import { Arrow, Button, ButtonLink, Link, onImageError } from '../components/ui';
import { boardSrc, coverSet, coverSrc, COVER_RATIO, PROJECTS, projectBySlug, type Project } from '../data/projects';
import { useDialog } from '../lib/motion';
import { cn } from '../utils/cn';

const CATEGORY: Record<Project['category'], string> = { Web: 'Web design', App: 'App design', Branding: 'Branding', Portfolio: 'Portfolio' };

function Case({ project }: { project: Project }) {
  const next = PROJECTS[(PROJECTS.indexOf(project) + 1) % PROJECTS.length];
  const facts = [
    ['Type', CATEGORY[project.category]],
    ['Year', project.year],
    ['Boards', String(Math.max(1, project.boards.length))],
    ['Views', String(project.views)],
  ];
  return (
    <div className="px-[clamp(16px,2.2vw,56px)] pb-[clamp(28px,3vw,72px)]">
      <div className="grid gap-x-10 gap-y-7 pb-[clamp(32px,3.6vw,84px)] pt-[clamp(30px,4.4vw,110px)] min-[810px]:grid-cols-[1.5fr_1fr]">
        <h1 className="h-chapter !text-left !text-[clamp(36px,10vw,64px)] text-balance min-[810px]:!text-[clamp(48px,5.4vw,130px)]">{project.title}</h1>
        <div className="flex flex-col justify-end gap-6">
          <p className="m-0 max-w-[34em] text-[clamp(17px,1.36vw,32px)] leading-[1.36] tracking-[-0.012em]">{project.summary}</p>
          <dl className="m-0 grid grid-cols-4 gap-4 border-t border-ink/10 pt-4">
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt className="mono opacity-50 !text-[max(11px,0.78vw)]">{name}</dt>
                <dd className="m-0 mt-1 text-[clamp(14px,1.05vw,24px)] font-semibold tracking-[-0.012em]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="flex flex-col gap-[clamp(6px,0.6vw,14px)]">
        {project.boards.length > 0 ? (
          project.boards.map(([file, w, h], i) => (
            <img
              key={file}
              src={boardSrc(file, w < 1400 ? 'disp' : '1400_webp')}
              alt={`${project.title}, board ${i + 1} of ${project.boards.length}`}
              width={w}
              height={h}
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
              onError={onImageError}
              className="h-auto w-full rounded-[max(6px,0.5vw)] bg-ink/5 outline outline-1 -outline-offset-1 outline-ink/8"
              style={{ aspectRatio: `${w} / ${h}` }}
            />
          ))
        ) : (
          <img
            src={coverSrc(project)}
            srcSet={coverSet(project)}
            sizes="(min-width: 1100px) 1000px, 94vw"
            alt={`${project.title} cover`}
            onError={onImageError}
            className="mx-auto w-full max-w-[1000px] rounded-[max(6px,0.5vw)] bg-ink/5 object-cover"
            style={{ aspectRatio: COVER_RATIO }}
          />
        )}
      </div>

      <div className="mt-[clamp(28px,3vw,64px)] flex justify-center">
        <ButtonLink href={project.url} size="lg" accent="#1878ff" aria-label={`View ${project.title} on Behance, opens in a new tab`}>
          {project.boards.length > 0 ? 'View on Behance' : 'See the full case on Behance'} <Arrow />
        </ButtonLink>
      </div>

      <Link to={`#/project/${next.slug}`} className="group mt-[clamp(56px,6vw,140px)] grid items-center gap-5 border-t border-ink/10 pt-[clamp(20px,2vw,44px)] min-[810px]:grid-cols-[1fr_auto]">
        <span>
          <span className="mono block opacity-50">Next project</span>
          <span className="mt-2 block text-[clamp(28px,3.8vw,92px)] font-extrabold uppercase leading-[0.96] tracking-[-0.045em]">{next.title}</span>
        </span>
        <img
          src={coverSrc(next, 404)}
          alt=""
          loading="lazy"
          onError={onImageError}
          className="w-full rounded-[8px] object-cover transition-[border-radius] duration-400 group-hover:rounded-[28px] min-[810px]:w-[clamp(200px,19vw,440px)]"
          style={{ aspectRatio: COVER_RATIO }}
        />
      </Link>
    </div>
  );
}

/** Case study sheet. Slides over whichever page you were on and gives you that page back. */
export function ProjectPanel({ slug, onClose }: { slug?: string; onClose: () => void }) {
  const found = slug ? projectBySlug(slug) : undefined;
  const [project, setProject] = useState(found);
  const [shown, setShown] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const open = Boolean(found);

  useDialog(open && Boolean(project), panel, onClose);

  useEffect(() => {
    if (found) {
      setProject(found);
      panel.current?.scrollTo(0, 0);
      let inner = 0;
      const outer = requestAnimationFrame(() => (inner = requestAnimationFrame(() => setShown(true))));
      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }
    setShown(false);
    const id = window.setTimeout(() => setProject(undefined), 720);
    return () => window.clearTimeout(id);
  }, [found]);

  if (!project) return null;
  return (
    <div className={cn(shown && open && 'is-open')} inert={!open}>
      <div className="panel-back" onClick={onClose} aria-hidden="true" />
      <div ref={panel} className="panel !outline-none" role="dialog" aria-modal="true" aria-label={project.title} tabIndex={-1} data-lenis-prevent>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-bg/90 px-[clamp(16px,2.2vw,56px)] py-3 backdrop-blur-md">
          <p className="mono m-0 truncate">
            {project.title} <span className="opacity-45">/ {project.year}</span>
          </p>
          <Button onClick={onClose} accent="#fff000">
            Close
            <svg viewBox="0 0 10 10" className="h-[0.7em] w-[0.7em]" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="m1 1 8 8M9 1 1 9" />
            </svg>
          </Button>
        </div>
        <Case key={project.id} project={project} />
      </div>
    </div>
  );
}
