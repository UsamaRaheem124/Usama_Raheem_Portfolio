import { Children, Fragment, isValidElement, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ComponentPropsWithRef, type CSSProperties, type ReactNode, type SyntheticEvent } from 'react';
import { cn } from '../utils/cn';
import { useReveal } from '../lib/motion';
import { navigate } from '../lib/router';

/* ----------------------------------------------------------------- Icons */

export function Arrow({ className, turn = 0 }: { className?: string; turn?: number }) {
  return (
    <svg viewBox="0 0 10 10" className={cn('h-[0.72em] w-[0.72em] shrink-0', className)} style={{ rotate: `${turn}deg` }} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M1 9 8.6 1.4M2.2 1.1h6.7v6.7" />
    </svg>
  );
}

export function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[1.55em] w-[1.55em]" fill="currentColor" aria-hidden="true">
      <path d="M10.7 3.3a2 2 0 0 1 2.6 0l6 5.1a2 2 0 0 1 .7 1.5V18a3 3 0 0 1-3 3h-2.5v-4.3a2.5 2.5 0 0 0-5 0V21H7a3 3 0 0 1-3-3V9.9a2 2 0 0 1 .7-1.5z" />
    </svg>
  );
}

export function SprayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[1.5em] w-[1.5em]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 11h10v9a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 6 20zM7.5 11V9.5a2.5 2.5 0 0 1 2.5-2.5h2a2.5 2.5 0 0 1 2.5 2.5V11M9.5 7V4h3v3" />
      <path d="M16.5 5h.01M19.5 3h.01M19.5 7h.01" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

/* ------------------------------------------------------------ Links etc. */

type LinkProps = ComponentPropsWithRef<'a'> & { to: string };

/** In-site link. Hash routes and section anchors both go through the router. */
export function Link({ to, onClick, children, ...rest }: LinkProps) {
  return (
    <a
      href={to}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

const Scribble = () => (
  <svg className="scribble" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength={1} d="M-8 34 10-4 20 44 36-6 45 46 61-6 70 46 86-6 94 44 110-2" />
  </svg>
);

interface ButtonBase {
  children: ReactNode;
  accent?: string;
  size?: 'md' | 'lg' | 'chip';
  className?: string;
  style?: CSSProperties;
}

const buttonClass = (size: ButtonBase['size'], className?: string) => cn('btn', size === 'lg' && 'btn-lg', size === 'chip' && 'btn-chip', className);
const accentStyle = (accent?: string, style?: CSSProperties) => ({ ...(accent ? { '--accent': accent } : {}), ...style }) as CSSProperties;

/** Internal (`to`) or external (`href`) link styled as a button. */
export function ButtonLink({ to, href, accent, size, className, style, children, ...rest }: ButtonBase & { to?: string; href?: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const shared = { className: buttonClass(size, className), style: accentStyle(accent, style) };
  if (to) {
    return (
      <Link to={to} {...shared} {...rest}>
        <Scribble />
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" {...shared} {...rest}>
      <Scribble />
      {children}
    </a>
  );
}

export function Button({ accent, size, className, style, children, type = 'button', ...rest }: ButtonBase & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClass(size, className)} style={accentStyle(accent, style)} {...rest}>
      <Scribble />
      {children}
    </button>
  );
}

/* ------------------------------------------------------------- Headlines */

export const Br = ({ from = 'lg' }: { from?: 'lg' | 'all' }) => <br className={from === 'lg' ? 'hidden min-[810px]:block' : undefined} />;

/**
 * Big uppercase headline, revealed word by word.
 * `label` is what screen readers announce; the split words are decorative.
 */
export function Headline({ as: Tag = 'h2', label, children, className, id }: { as?: 'h1' | 'h2'; label: string; children: ReactNode; className?: string; id?: string }) {
  const ref = useReveal<HTMLHeadingElement>();
  const words: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (typeof child === 'string') words.push(...child.split(/\s+/).filter(Boolean));
    else if (child != null && typeof child !== 'boolean') words.push(child);
  });
  let i = 0;
  return (
    <Tag ref={ref} id={id} className={className}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true">
        {words.map((word, key) => {
          if (isValidElement(word) && word.type === Br) return <Fragment key={key}>{word}</Fragment>;
          return (
            <Fragment key={key}>
              <span className="wm">
                <span className="wi" style={{ '--i': i++ } as CSSProperties}>
                  {word}
                </span>
              </span>{' '}
            </Fragment>
          );
        })}
      </span>
    </Tag>
  );
}

/** Simple fade-up wrapper that shares the reveal timing. */
export function FadeUp({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={cn('fade', className)} style={{ '--i': delay } as CSSProperties}>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- Images */

const FALLBACK =
  'data:image/svg+xml,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 60"><rect width="80" height="60" fill="#8885"/><path d="M27 24v8c0 4 2 6 5.5 6S38 36 38 32v-8M43 38V24h6c3 0 5 1.5 5 4.5S52 33 49 33h-6m5 0 6 5" fill="none" stroke="#888" stroke-width="2"/></svg>');

/** If a Behance file is ever removed, show a quiet monogram instead of a broken image. */
export function onImageError(e: SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.dataset.failed) return;
  img.dataset.failed = '1';
  img.removeAttribute('srcset');
  img.src = FALLBACK;
}
