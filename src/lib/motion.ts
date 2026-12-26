import { useEffect, useRef, useState, type RefObject } from 'react';
import { gsap } from 'gsap';
import Lenis from 'lenis';

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Smoothing that behaves the same at 60 and 120 fps. */
export const damp = (a: number, b: number, lambda: number, dt: number) => lerp(a, b, 1 - Math.exp(-lambda * dt));

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------- Scrolling */

let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (reducedMotion()) return () => {};
  const instance = new Lenis({ lerp: 0.11 });
  lenis = instance;
  const raf = (time: number) => instance.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(raf);
    instance.destroy();
    lenis = null;
  };
}

export const scrollVelocity = () => lenis?.velocity ?? 0;

export function lockScroll(locked: boolean) {
  document.documentElement.classList.toggle('is-locked', locked);
  if (locked) lenis?.stop();
  else lenis?.start();
}

/** Scrolls to a section (`s-services` for `services`) or to the top. */
export function scrollToAnchor(anchor: string | null, immediate = false) {
  const el = anchor ? document.getElementById(`s-${anchor}`) : null;
  if (anchor && !el) return;
  const y = el ? el.getBoundingClientRect().top + window.scrollY : 0;
  if (lenis) lenis.scrollTo(y, { immediate, force: true, duration: 1.3 });
  else window.scrollTo({ top: y, behavior: immediate || reducedMotion() ? 'auto' : 'smooth' });
}

/* ----------------------------------------------------------------- Hooks */

/** Runs a callback on every frame while `active`. `dt` is in seconds. */
export function useFrame(callback: (dt: number, time: number) => void, active = true) {
  const latest = useRef(callback);
  useEffect(() => {
    latest.current = callback;
  });
  useEffect(() => {
    if (!active) return;
    const fn = (time: number, delta: number) => latest.current(Math.min(delta, 64) / 1000, time);
    gsap.ticker.add(fn);
    return () => gsap.ticker.remove(fn);
  }, [active]);
}

export function useInView(ref: RefObject<Element | null>, margin = '0px', once = false) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) io.disconnect();
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, once]);
  return inView;
}

/**
 * Masked reveal. Elements stay visible until they are about to scroll in, then get armed
 * (hidden) off-screen and revealed on entry. Nothing is ever stuck invisible.
 * Pass `ready={false}` to hold an element back, e.g. behind the intro.
 */
export function useReveal<T extends HTMLElement>(ready = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    if (!ready) {
      el.classList.add('rv-arm');
      return;
    }
    let timer = 0;
    const play = () => {
      if (!el.classList.contains('rv-arm')) {
        el.classList.add('rv-arm');
        void el.offsetWidth;
      }
      el.classList.add('rv-in');
      timer = window.setTimeout(() => el.classList.remove('rv-arm', 'rv-in'), 2600);
      near.disconnect();
      enter.disconnect();
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.boundingClientRect.top > window.innerHeight) el.classList.add('rv-arm');
      },
      { rootMargin: '0px 0px 70% 0px' },
    );
    const enter = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) play();
        // Skipped past by an anchor jump: never leave it hidden above the fold.
        else if (entry.boundingClientRect.bottom < 0) el.classList.remove('rv-arm');
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.12 },
    );
    near.observe(el);
    enter.observe(el);
    return () => {
      window.clearTimeout(timer);
      near.disconnect();
      enter.disconnect();
      el.classList.remove('rv-arm', 'rv-in');
    };
  }, [ready]);
  return ref;
}

/** Keeps focus inside a dialog, closes on Escape and hands focus back afterwards. */
export function useDialog(open: boolean, ref: RefObject<HTMLElement | null>, onClose: () => void) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      before?.focus?.({ preventScroll: true });
    };
  }, [open, ref]);
}
