import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cn } from '../utils/cn';
import { damp, reducedMotion, useFrame, useInView } from '../lib/motion';

interface DragTrackProps {
  /** Accessible name of the carousel. */
  label: string;
  /** Idle drift in px per second. */
  speed?: number;
  className?: string;
  /** Gap between items, any CSS length. */
  gap: string;
  /** Offset of the first item from the left edge. */
  inset?: string;
  /** Rendered several times to fill the loop; `copy` is true for the duplicates. */
  children: (copy: boolean) => ReactNode;
}

/** Endless horizontal track: drag, flick, arrow keys and sideways scroll. */
export function DragTrack({ label, speed = 0, className, gap, inset, children }: DragTrackProps) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);
  const near = useInView(root, '160px');
  const s = useRef({ x: 0, v: 0, width: 0, drift: 1, hover: false, down: false, moved: false, id: 0, px: 0, start: 0, t: 0 });

  useEffect(() => {
    const measure = () => {
      if (!root.current || !group.current) return;
      const width = group.current.offsetWidth;
      if (!width) return;
      s.current.width = width;
      setCopies(Math.max(2, Math.ceil(root.current.offsetWidth / width) + 1));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    if (group.current) ro.observe(group.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      s.current.x += e.deltaX;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  useFrame((dt) => {
    const st = s.current;
    if (!st.width || !track.current) return;
    if (!st.down) {
      st.v *= Math.exp(-3 * dt);
      if (Math.abs(st.v) < 3) st.v = 0;
      st.drift = damp(st.drift, st.hover ? 0.2 : 1, 5, dt);
      st.x += (st.v + (reducedMotion() ? 0 : speed * st.drift)) * dt;
    }
    st.x = ((st.x % st.width) + st.width) % st.width;
    track.current.style.transform = `translate3d(${(-st.x).toFixed(2)}px, 0, 0)`;
  }, near);

  const onPointerDown = (e: PointerEvent) => {
    if (e.button) return;
    const st = s.current;
    Object.assign(st, { down: true, moved: false, id: e.pointerId, px: e.clientX, start: e.clientX, t: performance.now(), v: 0 });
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
    const dx = e.clientX - st.px;
    const dt = Math.max(1, now - st.t) / 1000;
    st.x -= dx;
    st.v = st.v * 0.55 + (-dx / dt) * 0.45;
    st.px = e.clientX;
    st.t = now;
  };
  const onPointerEnd = () => {
    const st = s.current;
    if (!st.down) return;
    st.down = false;
    if (performance.now() - st.t > 90) st.v = 0;
    st.v = Math.max(-3200, Math.min(3200, st.v));
    root.current?.classList.remove('is-down');
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    s.current.v += e.key === 'ArrowRight' ? 1100 : -1100;
  };

  return (
    <div
      ref={root}
      className={cn('drag', className)}
      role="region"
      aria-label={`${label}. Drag or use the left and right arrow keys.`}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onPointerEnter={(e) => (s.current.hover = e.pointerType === 'mouse')}
      onPointerLeave={(e) => {
        s.current.hover = false;
        if (e.pointerType === 'mouse' && !s.current.moved) onPointerEnd();
      }}
      onDragStart={(e) => e.preventDefault()}
      onKeyDown={onKeyDown}
      onClickCapture={(e) => {
        if (!s.current.moved) return;
        e.preventDefault();
        e.stopPropagation();
        s.current.moved = false;
      }}
    >
      <div ref={track} className="drag-track" style={{ marginLeft: inset }}>
        {Array.from({ length: copies }, (_, i) => (
          <div key={i} ref={i === 0 ? group : undefined} className="drag-group" style={{ gap, paddingRight: gap }} aria-hidden={i > 0 || undefined}>
            {children(i > 0)}
          </div>
        ))}
      </div>
    </div>
  );
}
