import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { Arrow, Link, onImageError } from '../components/ui';
import { boardSrc, coverSrc, projectById, type Project } from '../data/projects';
import { clamp, reducedMotion, scrollVelocity, useFrame, useInView } from '../lib/motion';
import { navigate } from '../lib/router';

interface Card {
  project: Project;
  src: string;
  /** object-position for the 4:5 crop */
  focus: string;
}

const cover = (id: number, focus: string): Card => ({ project: projectById(id), src: coverSrc(projectById(id)), focus });
const board = (id: number, file: string, focus: string): Card => ({ project: projectById(id), src: boardSrc(file), focus });

const CARDS: Card[] = [
  cover(13, '38% 50%'),
  board(19, '8260a3175190163.64af238988b52.jpg', '50% 50%'),
  board(5, '1cf215224587963.680e06d65c8b0.png', '72% 50%'),
  cover(25, '82% 50%'),
  cover(16, '62% 50%'),
  board(2, 'ad2185243289143.697e6e6d9b422.jpg', '42% 50%'),
  cover(11, '92% 50%'),
  board(19, '84627e175190163.64af238987c27.jpg', '50% 50%'),
  cover(12, '52% 50%'),
  cover(15, '100% 50%'),
  board(3, 'a4b291231095315.688283453142f.png', '92% 50%'),
  cover(6, '62% 50%'),
  board(23, '60e79b165824917.640e53eb9bb7c.png', '50% 50%'),
  cover(21, '16% 50%'),
  cover(24, '58% 50%'),
  board(2, 'f4416e243289143.697e6e6d98ab4.jpg', '88% 50%'),
];

const N = CARDS.length;
const GAP = 12;
/** Card scale by distance from the centre, measured in cards. */
const scaleAt = (d: number) => 0.24 + 0.76 * Math.exp(-Math.pow(Math.abs(d) / 1.3, 2.1));

/** Endless fisheye gallery: whatever is in the middle gets the wall space. */
export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const near = useInView(root, '120px');
  const size = useRef({ w: 0, view: 0 });
  const s = useRef({ at: 0.4, v: 0, down: false, moved: false, id: 0, px: 0, start: 0, t: 0 });

  useEffect(() => {
    const measure = () => {
      const first = cards.current[0];
      if (first && root.current) size.current = { w: first.offsetWidth, view: root.current.offsetWidth };
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      s.current.at += e.deltaX / 420;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  useFrame((dt) => {
    const st = s.current;
    const { w, view } = size.current;
    if (!w) return;
    if (!st.down) {
      st.v *= Math.exp(-2.4 * dt);
      const drift = reducedMotion() ? 0 : 0.075 + clamp(Math.abs(scrollVelocity()) / 90, 0, 0.7);
      st.at += (st.v + drift) * dt;
    }
    st.at = ((st.at % N) + N) % N;

    // Lay the row out from the centre card outwards with exact gaps.
    const centre = Math.round(st.at);
    const delta = centre - st.at;
    const pitch = w * scaleAt(0.5) + GAP;
    const height = w * 1.25;
    const place = (index: number, d: number, x: number) => {
      const card = cards.current[index];
      const label = labels.current[index];
      if (!card || !label) return;
      const k = scaleAt(d);
      const shown = Math.abs(x) < view / 2 + w * k;
      card.style.visibility = shown ? 'visible' : 'hidden';
      label.style.visibility = shown ? 'visible' : 'hidden';
      if (!shown) return;
      card.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scale(${k.toFixed(4)})`;
      label.style.opacity = clamp((k - 0.6) / 0.22).toFixed(3);
      label.style.transform = `translate3d(${x.toFixed(2)}px, ${(height * (0.5 + k / 2) + 16).toFixed(2)}px, 0) translateX(-50%)`;
    };
    const wrap = (i: number) => ((i % N) + N) % N;
    const x0 = delta * pitch;
    place(wrap(centre), delta, x0);
    for (const side of [1, -1]) {
      let x = x0;
      let k = scaleAt(delta);
      for (let i = 1; i <= N / 2 - (side < 0 ? 1 : 0); i++) {
        const d = delta + i * side;
        const next = scaleAt(d);
        x += side * ((w * (k + next)) / 2 + GAP);
        k = next;
        place(wrap(centre + i * side), d, x);
      }
    }
  }, near);

  const perCard = () => size.current.w * scaleAt(0.5) + GAP;

  const onPointerDown = (e: PointerEvent) => {
    if (e.button) return;
    Object.assign(s.current, { down: true, moved: false, id: e.pointerId, px: e.clientX, start: e.clientX, t: performance.now(), v: 0 });
  };
  const onPointerMove = (e: PointerEvent) => {
    const st = s.current;
    if (!st.down || e.pointerId !== st.id) return;
    if (!st.moved && Math.abs(e.clientX - st.start) > 5) {
      st.moved = true;
      root.current?.setPointerCapture(e.pointerId);
      root.current?.classList.add('is-down');
    }
    const now = performance.now();
    const step = -(e.clientX - st.px) / perCard();
    st.at += step;
    st.v = st.v * 0.5 + (step / (Math.max(1, now - st.t) / 1000)) * 0.5;
    st.px = e.clientX;
    st.t = now;
  };
  const onPointerEnd = () => {
    const st = s.current;
    if (!st.down) return;
    st.down = false;
    if (performance.now() - st.t > 90) st.v = 0;
    st.v = clamp(st.v, -7, 7);
    root.current?.classList.remove('is-down');
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      s.current.v += e.key === 'ArrowRight' ? 2.4 : -2.4;
    } else if (e.key === 'Enter' && e.target === root.current) {
      navigate(`#/project/${CARDS[Math.round(s.current.at) % N].project.slug}`);
    }
  };

  return (
    <section
      ref={root}
      id="s-gallery"
      data-scene="dark"
      className="gallery"
      aria-label="Selected work. Drag, or use the arrow keys, and press Enter to open the project in the middle."
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onPointerLeave={() => !s.current.moved && onPointerEnd()}
      onDragStart={(e) => e.preventDefault()}
      onKeyDown={onKeyDown}
      onClickCapture={(e) => {
        if (!s.current.moved) return;
        e.preventDefault();
        e.stopPropagation();
        s.current.moved = false;
      }}
    >
      {CARDS.map((card, i) => (
        <Link
          key={card.src}
          ref={(el: HTMLAnchorElement | null) => {
            cards.current[i] = el;
          }}
          to={`#/project/${card.project.slug}`}
          className="gallery-card"
          tabIndex={-1}
          draggable={false}
        >
          <img src={card.src} alt={card.project.title} onError={onImageError} loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover" style={{ objectPosition: card.focus }} />
        </Link>
      ))}
      {CARDS.map((card, i) => (
        <span
          key={card.src}
          ref={(el) => {
            labels.current[i] = el;
          }}
          className="gallery-label mono pointer-events-none"
          aria-hidden="true"
        >
          {card.project.title} <Arrow />
        </span>
      ))}
    </section>
  );
}
