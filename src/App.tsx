import { useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { Intro, shouldPlayIntro } from './components/Intro';
import { projectBySlug } from './data/projects';
import { lockScroll, scrollToAnchor, startSmoothScroll } from './lib/motion';
import { parseRoute, takePendingScroll, useHash, type PageName } from './lib/router';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { Page } from './pages/Page';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { ProjectPanel } from './pages/ProjectPanel';
import { WorkPage } from './pages/WorkPage';
import { About } from './sections/About';
import { Featured } from './sections/Featured';
import { Footer } from './sections/Footer';
import { Gallery } from './sections/Gallery';
import { Hero } from './sections/Hero';
import { Journey } from './sections/Journey';
import { Services } from './sections/Services';

const TONE: Record<PageName, 'light' | 'dark' | undefined> = { home: undefined, work: 'light', about: 'dark', contact: 'dark', playground: 'dark' };
const TITLE: Record<PageName, string> = {
  home: 'Usama Raheem | Graphics & UI/UX Designer',
  work: 'Work | Usama Raheem',
  about: 'About | Usama Raheem',
  contact: 'Start a project | Usama Raheem',
  playground: 'Playground | Usama Raheem',
};

/** Flips the whole page between black and white as sections cross the fold. */
function useScenes() {
  useEffect(() => {
    const root = document.documentElement;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('#home [data-scene]'));
    const footer = document.getElementById('s-contact');
    const meta = document.querySelector('meta[name="theme-color"]');
    let raf = 0;
    const update = () => {
      raf = 0;
      let scene = 'light';
      for (const section of sections) {
        // `data-line` moves the switch point, as a share of the viewport height.
        const line = window.innerHeight * Number(section.dataset.line ?? 0.6);
        if (section.getBoundingClientRect().top <= line) scene = section.dataset.scene ?? scene;
      }
      root.dataset.scene = scene;
      const edge = footer?.getBoundingClientRect().top ?? Infinity;
      root.dataset.head = edge < 44 ? 'dark' : scene;
      root.dataset.dock = edge < window.innerHeight - 36 ? 'dark' : scene;
      meta?.setAttribute('content', scene === 'dark' ? '#000000' : '#ffffff');
    };
    const queue = () => {
      raf ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);
}

export default function App() {
  const hash = useHash();
  const route = useMemo(() => parseRoute(hash), [hash]);
  const [intro, setIntro] = useState(shouldPlayIntro);
  const [ready, setReady] = useState(!intro);

  // A project opens on top of whatever page you were on.
  const [base, setBase] = useState({ page: 'home' as PageName, hash: '#/', service: undefined as string | undefined });
  const here = hash || '#/';
  if (route.page !== 'project' && here !== base.hash) setBase({ page: route.page, hash: here, service: route.service });

  const slug = route.page === 'project' && projectBySlug(route.slug ?? '') ? route.slug : undefined;
  const covered = base.page !== 'home' || Boolean(slug);
  const before = useRef(base.page);

  useEffect(() => startSmoothScroll(), []);
  useScenes();

  useEffect(() => {
    lockScroll(covered || !ready);
    const cameFromPage = before.current !== 'home';
    before.current = base.page;
    if (route.page !== 'home') return;
    const target = takePendingScroll();
    if (target !== undefined) scrollToAnchor(target, cameFromPage);
  }, [covered, ready, base.page, route]);

  useEffect(() => {
    const project = slug ? projectBySlug(slug) : undefined;
    document.title = project ? `${project.title} | Usama Raheem` : TITLE[base.page];
  }, [slug, base.page]);

  const page = (name: PageName) => ({ open: base.page === name, covered: base.page !== 'home' && base.page !== name, tone: TONE[name] ?? 'light', label: TITLE[name] });

  return (
    <>
      {intro && <Intro onReveal={() => setReady(true)} onDone={() => setIntro(false)} />}

      <div inert={Boolean(slug)}>
        <Header page={base.page} tone={TONE[base.page]} />
      </div>

      <main id="home" inert={covered}>
        <Hero ready={ready} />
        <Gallery />
        <About />
        <Featured />
        <Services />
        <Journey />
        <Footer />
      </main>

      <div inert={Boolean(slug)}>
        <Page {...page('work')}>
          <WorkPage />
        </Page>
        <Page {...page('about')}>
          <AboutPage />
        </Page>
        <Page {...page('contact')}>
          <ContactPage key={base.service ?? 'any'} service={base.service} />
        </Page>
        <Page {...page('playground')}>
          <PlaygroundPage />
        </Page>
      </div>

      <ProjectPanel slug={slug} onClose={() => (window.location.hash = base.hash)} />
    </>
  );
}
