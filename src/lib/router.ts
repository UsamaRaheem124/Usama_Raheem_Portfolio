import { useSyncExternalStore } from 'react';
import { scrollToAnchor } from './motion';

/** Hash routes keep every page shareable while the build stays a single HTML file. */
export type PageName = 'home' | 'work' | 'about' | 'contact' | 'playground';

export interface Route {
  page: PageName | 'project';
  slug?: string;
  service?: string;
}

const PAGES: PageName[] = ['work', 'about', 'contact', 'playground'];

export function parseRoute(hash: string): Route {
  if (!hash.startsWith('#/')) return { page: 'home' };
  const [path, query = ''] = hash.slice(2).split('?');
  const [first, second] = path.split('/');
  if (first === 'project' && second) return { page: 'project', slug: second };
  const page = PAGES.find((p) => p === first);
  if (!page) return { page: 'home' };
  return { page, service: new URLSearchParams(query).get('service') ?? undefined };
}

const subscribe = (fn: () => void) => {
  window.addEventListener('hashchange', fn);
  return () => window.removeEventListener('hashchange', fn);
};

export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash);

/** Where the home page should scroll once it is showing again. `undefined` keeps the position. */
let pending: string | null | undefined = window.location.hash.length > 1 && !window.location.hash.startsWith('#/') ? window.location.hash.slice(1) : undefined;

export function takePendingScroll() {
  const value = pending;
  pending = undefined;
  return value;
}

export function navigate(to: string) {
  const isHome = parseRoute(to).page === 'home';
  const target = isHome ? (to.startsWith('#/') ? null : to.slice(1)) : undefined;
  if (window.location.hash === to) {
    if (target !== undefined) scrollToAnchor(target);
    return;
  }
  pending = target;
  window.location.hash = to;
}
