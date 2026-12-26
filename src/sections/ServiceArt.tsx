import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { onImageError } from '../components/ui';
import { boardSrc, coverSrc, projectById } from '../data/projects';
import { BRANDS } from '../data/site';
import { reducedMotion, useInView } from '../lib/motion';
import { cn } from '../utils/cn';

/** Moving artwork for each service, built only from published projects. */

const Img = ({ src, className, style }: { src: string; className?: string; style?: CSSProperties }) => (
  <img src={src} alt="" loading="lazy" decoding="async" draggable={false} onError={onImageError} className={className} style={style} />
);

/* Full landing pages scrolling past each other on a tilted wall. */
const PAGES = [
  { file: 'bebc75224587963.680e06d65cf90.png', dir: 'page-down', time: 46 },
  { file: '98c0bd243289143.697e6e6d9a280.jpg', dir: 'page-up', time: 30 },
  { file: '14d75a224584985.680df5ceeaf0c.jpg', dir: 'page-down', time: 38 },
];
function LandingArt() {
  return (
    <div className="absolute -inset-[14%] flex rotate-[-7deg] gap-[2.5%]">
      {PAGES.map((p) => (
        <div key={p.file} className="min-w-0 flex-1">
          <Img src={boardSrc(p.file)} className="w-full max-w-none rounded-[6px]" style={{ animation: `${p.dir} ${p.time}s cubic-bezier(.45,0,.55,1) infinite alternate` }} />
        </div>
      ))}
    </div>
  );
}

/* Three rows of interface boards sliding in opposite directions. */
const BOARDS = [
  ['ad2185243289143.697e6e6d9b422.jpg', 'f4416e243289143.697e6e6d98ab4.jpg', 'cf0bf1243289143.697f89f8d2fad.jpg'],
  ['fe9af5243289143.697e6e6d999ce.jpg', 'd38592243289143.697e6e6d9c19c.jpg', '5e398d243289143.697e6e6d9560a.jpg'],
  ['f4416e243289143.697e6e6d98ab4.jpg', 'ad2185243289143.697e6e6d9b422.jpg', 'fe9af5243289143.697e6e6d999ce.jpg'],
];
function InterfaceArt() {
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-[2.6%] py-[2.6%]">
      {BOARDS.map((row, i) => (
        <div key={i} className="flex h-[31%] w-max" style={{ animation: `${i % 2 ? 'run-right' : 'run-left'} ${26 + i * 5}s linear infinite` }}>
          {[...row, ...row].map((file, j) => (
            <Img key={j} src={boardSrc(file)} className="mr-[10px] h-full w-auto rounded-[6px] object-cover" style={{ aspectRatio: '16 / 9' }} />
          ))}
        </div>
      ))}
    </div>
  );
}

/* Columns of app screens. */
const APPS: [number, string][][] = [
  [[16, '62% 50%'], [21, '16% 50%'], [1, '78% 50%']],
  [[11, '92% 50%'], [15, '100% 50%'], [18, '45% 50%']],
];
function AppArt() {
  return (
    <div className="absolute inset-[3%] flex gap-[3%]">
      {APPS.map((column, i) => (
        <div key={i} className="min-w-0 flex-1">
          <div style={{ animation: `${i ? 'run-down' : 'run-up'} ${24 + i * 6}s linear infinite` }}>
            {[...column, ...column].map(([id, focus], j) => (
              <Img key={j} src={coverSrc(projectById(id))} className="mb-[10px] aspect-[4/5] w-full rounded-[8px] object-cover" style={{ objectPosition: focus }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* A stack that steps forward, one site at a time. */
interface StepItem {
  src: string;
  focus?: string;
}
function Steps({ items, axis, live, ratio, size }: { items: StepItem[]; axis: 'x' | 'y'; live: boolean; ratio: string; size: string }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!live || reducedMotion()) return;
    const id = window.setInterval(() => setActive((i) => i + 1), 1900);
    return () => window.clearInterval(id);
  }, [live]);
  const n = items.length;
  return (
    <div className="absolute inset-0 grid place-items-center">
      {items.map((item, i) => {
        let d = (((i - active) % n) + n) % n;
        if (d > n / 2) d -= n;
        const hidden = Math.abs(d) > 1;
        const move = d * (axis === 'x' ? 96 : 92);
        return (
          <Img
            key={item.src}
            src={item.src}
            className="absolute rounded-[8px] object-cover"
            style={{
              [axis === 'x' ? 'height' : 'width']: size,
              aspectRatio: ratio,
              objectPosition: item.focus,
              transform: `translate${axis.toUpperCase()}(${move}%) scale(${d === 0 ? 1 : 0.8})`,
              opacity: hidden ? 0 : 1,
              transition: hidden ? 'none' : 'transform .85s cubic-bezier(.65,0,.2,1), opacity .3s',
            }}
          />
        );
      })}
    </div>
  );
}

const SITES: StepItem[] = [
  { src: boardSrc('1cf215224587963.680e06d65c8b0.png') },
  { src: boardSrc('f37602224584985.680df5ceeb683.jpg') },
  { src: coverSrc(projectById(9)), focus: '50% 22%' },
  { src: coverSrc(projectById(7)), focus: '50% 60%' },
  { src: coverSrc(projectById(6)), focus: '50% 40%' },
];

const POSTERS: StepItem[] = [
  { src: boardSrc('8260a3175190163.64af238988b52.jpg') },
  { src: coverSrc(projectById(25)), focus: '82% 50%' },
  { src: boardSrc('84627e175190163.64af238987c27.jpg') },
  { src: boardSrc('a4b291231095315.688283453142f.png'), focus: '92% 50%' },
  { src: boardSrc('1a6e34175190163.64af23898651f.jpg'), focus: '78% 50%' },
];

/* Client marks lighting up in turn. */
const FLASH = ['#ff00ff', '#fff000', '#0fe646', '#ff4500', '#1878ff', '#bc35ff', '#ffffff', '#fff000', '#ff00ff'];
const ORDER = [0, 5, 2, 7, 3, 6, 1, 8, 4];
const TILES = [...BRANDS, BRANDS[0]];
function LogoArt() {
  return (
    <div className="absolute inset-[3%] grid grid-cols-3 grid-rows-3 gap-[2.4%]">
      {TILES.map((brand, i) => (
        <div
          key={i}
          className="grid place-items-center rounded-[8px] bg-[#111] text-white"
          style={{ '--flash': FLASH[i], animation: `tile-flash 7.2s ${ORDER[i] * 0.8}s linear infinite` } as CSSProperties}
        >
          <span className="logo-ink block" style={{ '--logo': `url("${brand.src}")`, background: 'currentColor', height: `${brand.size * 100}%`, maxWidth: '76%', aspectRatio: brand.ratio } as CSSProperties} />
        </div>
      ))}
    </div>
  );
}

export function ServiceArt({ id }: { id: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref, '80px');
  return (
    <div ref={ref} className={cn('svc-media media', live && 'is-live')} aria-hidden="true">
      {id === 'landing' && <LandingArt />}
      {id === 'uiux' && <InterfaceArt />}
      {id === 'app' && <AppArt />}
      {id === 'web' && <Steps items={SITES} axis="y" live={live} ratio="16 / 10" size="82%" />}
      {id === 'brand' && <LogoArt />}
      {id === 'print' && <Steps items={POSTERS} axis="x" live={live} ratio="4 / 5" size="78%" />}
    </div>
  );
}
