import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../utils/cn';

interface PageProps {
  open: boolean;
  /** Another page is taking over, so stay put underneath it instead of wiping out. */
  covered: boolean;
  tone: 'light' | 'dark';
  label: string;
  children: ReactNode;
  className?: string;
}

/** Full-screen page that wipes in over the home page and has its own scroll. */
export function Page({ open, covered, tone, label, children, className }: PageProps) {
  const ref = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      let inner = 0;
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => {
          setShown(true);
          ref.current?.focus({ preventScroll: true });
        });
      });
      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }
    const id = window.setTimeout(() => {
      setShown(false);
      setMounted(false);
    }, 780);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!mounted) return null;
  return (
    <main
      ref={ref}
      tabIndex={-1}
      aria-label={label}
      data-tone={tone}
      data-lenis-prevent
      inert={!open}
      className={cn('page !outline-none', shown && (open || covered) && 'is-open', className)}
      style={{ zIndex: open ? 52 : 51 }}
    >
      {children}
    </main>
  );
}
