import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { BrushLogo } from '../components/Brush';
import { useFrame } from '../lib/motion';
import { Spray } from '../lib/spray';
import { cn } from '../utils/cn';

const COLORS = [
  ['#ff00ff', 'Magenta'],
  ['#ff4500', 'Orange'],
  ['#fff000', 'Yellow'],
  ['#0fe646', 'Green'],
  ['#1878ff', 'Blue'],
  ['#bc35ff', 'Violet'],
  ['#ffffff', 'White'],
] as const;
const SIZES = [
  [11, 'Fine cap'],
  [24, 'Standard cap'],
  [46, 'Fat cap'],
] as const;

/** A blank wall and seven cans. */
export function PlaygroundPage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const spray = useRef<Spray | null>(null);
  const held = useRef(false);
  const [color, setColor] = useState<string>(COLORS[0][0]);
  const [size, setSize] = useState<number>(24);
  const [steps, setSteps] = useState(0);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!canvas.current) return;
    const s = new Spray(canvas.current);
    spray.current = s;
    const ro = new ResizeObserver(() => s.resize());
    ro.observe(canvas.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!spray.current) return;
    spray.current.color = color;
    spray.current.size = size;
  }, [color, size]);

  useFrame(() => spray.current?.tick(held.current));

  const point = (e: PointerEvent) => {
    const box = canvas.current?.getBoundingClientRect();
    return [e.clientX - (box?.left ?? 0), e.clientY - (box?.top ?? 0)] as const;
  };
  const release = () => {
    held.current = false;
    spray.current?.end();
  };
  const save = async () => {
    const blob = await spray.current?.toBlob('#000000');
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'usama-playground.png';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const tool = 'mono flex h-9 items-center rounded-[6px] px-3 transition-colors duration-200 hover:bg-ink/15 disabled:opacity-35 disabled:hover:bg-transparent';

  return (
    <div className="relative h-full overflow-hidden">
      <h1 className="sr-only">Playground</h1>
      <BrushLogo className="pointer-events-none absolute left-1/2 top-[46%] w-[min(74vw,1500px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.075]" />
      <canvas
        ref={canvas}
        className="spray-cursor absolute inset-0 h-full w-full touch-none"
        aria-label="Spray paint canvas"
        onPointerDown={(e) => {
          if (e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          spray.current?.remember();
          setSteps((n) => Math.min(8, n + 1));
          setTouched(true);
          held.current = true;
          spray.current?.begin(...point(e));
        }}
        onPointerMove={(e) => {
          if (!held.current) return;
          const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
          const box = canvas.current?.getBoundingClientRect();
          if (events.length && box) events.forEach((ev) => spray.current?.move(ev.clientX - box.left, ev.clientY - box.top));
          else spray.current?.move(...point(e));
        }}
        onPointerUp={release}
        onPointerCancel={release}
      />

      <p className={cn('lead pointer-events-none absolute inset-x-0 bottom-[calc(var(--edge)+76px)] m-0 px-6 text-center transition-opacity duration-500 max-[809px]:bottom-[190px]', touched && 'opacity-0')}>
        Pick a colour. Leave a mark.
      </p>

      <div className="absolute bottom-[var(--edge)] left-1/2 flex -translate-x-1/2 flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-[8px] bg-[#1b1b1b]/90 px-3 py-2 backdrop-blur-md max-[809px]:bottom-[76px] max-[809px]:w-[calc(100%-32px)] max-[809px]:max-w-[420px]" role="toolbar" aria-label="Spray tools">
        <div className="flex items-center gap-1" role="group" aria-label="Colour">
          {COLORS.map(([value, name]) => (
            <button key={value} type="button" aria-label={name} aria-pressed={color === value} onClick={() => setColor(value)} className="grid h-9 w-9 place-items-center">
              <span className={cn('block h-6 w-6 rounded-full transition-[scale,box-shadow] duration-200', color === value ? 'scale-110 shadow-[0_0_0_2px_#1b1b1b,0_0_0_4px_#fff]' : 'hover:scale-110')} style={{ background: value }} />
            </button>
          ))}
        </div>
        <div className="flex items-center" role="group" aria-label="Cap size">
          {SIZES.map(([value, name]) => (
            <button key={value} type="button" aria-label={name} aria-pressed={size === value} onClick={() => setSize(value)} className={cn('grid h-9 w-9 place-items-center rounded-[6px]', size === value ? 'bg-ink/20' : 'hover:bg-ink/10')}>
              <span className="block rounded-full bg-ink" style={{ width: 5 + value * 0.3, height: 5 + value * 0.3 }} />
            </button>
          ))}
        </div>
        <div className="flex items-center">
          <button type="button" className={tool} disabled={!steps} onClick={() => setSteps(spray.current?.undo() ?? 0)}>
            Undo
          </button>
          <button
            type="button"
            className={tool}
            disabled={!touched}
            onClick={() => {
              spray.current?.remember();
              spray.current?.clear();
              setSteps((n) => Math.min(8, n + 1));
            }}
          >
            Clear
          </button>
          <button type="button" className={tool} disabled={!touched} onClick={save}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
