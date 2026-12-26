import type { CSSProperties } from 'react';
import { NAV } from '../data/site';
import type { PageName } from '../lib/router';
import { BrushLogo, Tick } from './Brush';
import { ButtonLink, HomeIcon, Link, SprayIcon } from './ui';

/** Fixed controls. On phones the navigation moves to a thumb-friendly bar at the bottom. */
export function Header({ page, tone }: { page: PageName; tone?: 'light' | 'dark' }) {
  return (
    <>
      <Link to="#/" className="brand" aria-label="Usama Raheem, home">
        <BrushLogo hover className="w-full" />
      </Link>
      <header className="head" data-tone={tone}>
        <nav className="nav mono" aria-label="Main navigation">
          <Link to="#/" aria-label="Home" aria-current={page === 'home' ? 'page' : undefined}>
            <HomeIcon />
          </Link>
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} aria-current={item.to === `#/${page}` ? 'page' : undefined} style={{ '--accent': item.accent } as CSSProperties}>
              {item.label}
              <Tick />
            </Link>
          ))}
          <Link to="#/playground" className="only-desktop" aria-current={page === 'playground' ? 'page' : undefined} style={{ '--accent': '#0fe646' } as CSSProperties}>
            <SprayIcon />
            Playground
            <Tick />
          </Link>
        </nav>
        <div className="actions">
          <Link to="#/playground" className="play-pill mono" aria-label="Playground">
            <SprayIcon />
            Play
          </Link>
          <ButtonLink to="#/contact" accent="#fff000" aria-current={page === 'contact' ? 'page' : undefined}>
            Let’s talk
          </ButtonLink>
        </div>
      </header>
    </>
  );
}
