import { useEffect, useRef, useState } from 'react';
import { BrushLogo } from '../components/Brush';
import { Arrow, ButtonLink, Link } from '../components/ui';
import { LINKS } from '../data/site';
import { copyText } from '../lib/copy';
import { clamp, reducedMotion, useFrame, useInView } from '../lib/motion';

const MENU = [
  { label: 'Home', to: '#/' },
  { label: 'Work', to: '#/work' },
  { label: 'Services', to: '#services' },
  { label: 'About', to: '#/about' },
  { label: 'Playground', to: '#/playground' },
  { label: 'Contact', to: '#/contact' },
];

function KarachiTime() {
  const format = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date());
  const [time, setTime] = useState(format);
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time}</span>;
}

export function CopyEmail({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(id);
  }, [copied]);
  return (
    <button
      type="button"
      className={className}
      aria-label={`Copy ${LINKS.email}`}
      onClick={async () => {
        if (await copyText(LINKS.email)) setCopied(true);
        else window.location.href = `mailto:${LINKS.email}`;
      }}
    >
      <span className="underline decoration-1 underline-offset-[0.18em] transition-colors duration-200 hover:text-sun" aria-live="polite">
        {copied ? 'Copied to clipboard' : LINKS.email}
      </span>
    </button>
  );
}

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const near = useInView(root, '60px');

  // The footer slides out from underneath the page.
  useFrame(() => {
    if (!root.current || !inner.current || reducedMotion()) return;
    const box = root.current.getBoundingClientRect();
    const p = clamp((window.innerHeight - box.top) / Math.min(box.height, window.innerHeight));
    inner.current.style.transform = p < 1 ? `translate3d(0, ${((p - 1) * 22).toFixed(2)}%, 0)` : '';
  }, near);

  return (
    <footer ref={root} id="s-contact" className="footer">
      <div ref={inner} className="footer-inner">
        <div className="col-span-2 min-[810px]:col-span-1">
          <h2 className="h-about !text-left !text-[clamp(33px,3.75vw,90px)] max-[809px]:!text-[10vw]">
            Let’s build <br />
            something great.
          </h2>
          <div className="mt-[clamp(22px,1.9vw,44px)]">
            <ButtonLink to="#/contact" size="lg" accent="#ff00ff">
              Start a project <Arrow />
            </ButtonLink>
          </div>
          <p className="nastaliq m-0 mt-4 text-[clamp(18px,1.5vw,34px)] opacity-70" lang="ur" dir="rtl" style={{ textAlign: 'left' }}>
            چلیں، کچھ خوبصورت بنائیں
          </p>
        </div>

        <nav className="dim-siblings flex flex-col items-start gap-[2px] text-[clamp(23px,2vw,48px)] font-extrabold uppercase leading-none tracking-[-0.025em]" aria-label="Footer">
          {MENU.map((item) => (
            <Link key={item.to} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col justify-between gap-10">
          <div className="dim-siblings flex flex-col items-start gap-[3px] text-[clamp(15px,1.16vw,28px)] font-bold uppercase leading-[1.05]">
            <a href={LINKS.behance} target="_blank" rel="noreferrer">
              Behance
            </a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </div>
          <div>
            <p className="mono m-0 mb-1.5 opacity-50 !text-[max(11px,0.78vw)]">Prefer email instead?</p>
            <CopyEmail className="text-left text-[clamp(13px,1.16vw,28px)] font-medium tracking-[-0.02em]" />
          </div>
        </div>

        <Link to="#/" className="self-end max-[809px]:col-span-2" aria-label="Back to top">
          <BrushLogo loop className="w-[clamp(170px,16.8vw,400px)]" />
        </Link>
        <p className="mono m-0 self-end opacity-50">
          Karachi, Pakistan
          <br />
          <KarachiTime /> PKT
        </p>
        <p className="mono m-0 self-end opacity-50">© {new Date().getFullYear()} Usama Raheem. All rights reserved.</p>
      </div>
    </footer>
  );
}
