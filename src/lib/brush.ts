/**
 * Brush lettering engine.
 *
 * Each letter is a set of hand-placed pen strokes. The engine turns a stroke into a
 * rough-edged polygon, so words can be painted on, wiped off and remixed (the logo
 * variants) without a single image file.
 *
 * Units: cap height = 100. y runs from 0 (cap line) to 100 (baseline).
 */

type Pt = [number, number];

interface StrokeDef {
  p: Pt[];
  /** Multiplies the brush weight for this stroke. */
  k?: number;
}

interface Glyph {
  w: number;
  s: StrokeDef[];
}

/* Skeletons are authored in a 0–1 box and scaled at build time. */
const GLYPHS: Record<string, Glyph> = {
  A: { w: 0.55, s: [{ p: [[0.31, -0.03], [0.18, 0.46], [-0.03, 1.05]] }, { p: [[0.29, -0.01], [0.39, 0.5], [0.53, 1.03]] }, { p: [[0.03, 0.7], [0.51, 0.61]], k: 0.8 }] },
  B: { w: 0.52, s: [{ p: [[0.08, 0], [0.04, 1]] }, { p: [[-0.03, 0.05], [0.26, -0.01], [0.45, 0.14], [0.35, 0.38], [0.08, 0.5]] }, { p: [[0.08, 0.49], [0.39, 0.49], [0.5, 0.71], [0.35, 0.95], [-0.05, 1.01]] }] },
  C: { w: 0.48, s: [{ p: [[0.52, 0.18], [0.41, 0], [0.17, 0.1], [0.01, 0.48], [0.07, 0.88], [0.27, 1], [0.51, 0.83]] }] },
  D: { w: 0.54, s: [{ p: [[0.09, 0], [0.04, 1]] }, { p: [[-0.04, 0.04], [0.28, 0.03], [0.51, 0.28], [0.46, 0.7], [0.23, 0.97], [-0.05, 1]] }] },
  E: { w: 0.45, s: [{ p: [[0.1, 0.01], [0.03, 0.99]] }, { p: [[0.02, 0.05], [0.52, -0.02]] }, { p: [[0.04, 0.51], [0.42, 0.44]], k: 0.9 }, { p: [[-0.03, 0.99], [0.48, 0.93]] }] },
  F: { w: 0.43, s: [{ p: [[0.1, 0.01], [0.01, 1.07]] }, { p: [[0.02, 0.05], [0.54, -0.02]] }, { p: [[0.04, 0.52], [0.42, 0.44]], k: 0.9 }] },
  G: { w: 0.54, s: [{ p: [[0.53, 0.17], [0.41, 0], [0.17, 0.1], [0.01, 0.48], [0.07, 0.88], [0.26, 1], [0.48, 0.84]] }, { p: [[0.27, 0.57], [0.57, 0.52]], k: 0.9 }, { p: [[0.52, 0.52], [0.46, 1.08]] }] },
  H: { w: 0.55, s: [{ p: [[0.09, -0.01], [0.01, 1.04]] }, { p: [[0.54, -0.05], [0.46, 1.03]] }, { p: [[0.02, 0.57], [0.55, 0.46]], k: 0.85 }] },
  I: { w: 0.16, s: [{ p: [[0.12, -0.02], [0.04, 1.03]] }] },
  J: { w: 0.42, s: [{ p: [[0.41, -0.03], [0.35, 0.62], [0.26, 0.95], [0.1, 1], [-0.03, 0.82]] }] },
  K: { w: 0.53, s: [{ p: [[0.09, -0.01], [0.01, 1.04]] }, { p: [[0.53, -0.03], [0.07, 0.6]] }, { p: [[0.19, 0.46], [0.55, 1.06]] }] },
  L: { w: 0.42, s: [{ p: [[0.11, -0.02], [0.04, 0.98]] }, { p: [[-0.01, 0.98], [0.48, 0.92]] }] },
  M: { w: 0.72, s: [{ p: [[0.12, -0.01], [-0.02, 1.05]] }, { p: [[0.11, -0.02], [0.31, 0.72]], k: 0.95 }, { p: [[0.66, -0.06], [0.3, 0.74]], k: 0.95 }, { p: [[0.66, -0.04], [0.67, 1.05]] }] },
  N: { w: 0.56, s: [{ p: [[0.09, 0], [0.01, 1.05]] }, { p: [[0.09, -0.02], [0.44, 1.01]] }, { p: [[0.56, -0.07], [0.45, 1.02]] }] },
  O: { w: 0.55, s: [{ p: [[0.38, 0], [0.13, 0.1], [0, 0.5], [0.07, 0.9], [0.26, 1.01], [0.47, 0.8], [0.55, 0.4], [0.45, 0.07], [0.22, 0.02]] }] },
  P: { w: 0.48, s: [{ p: [[0.09, 0], [0.01, 1.07]] }, { p: [[-0.04, 0.06], [0.27, -0.02], [0.51, 0.16], [0.4, 0.46], [0.05, 0.61]] }] },
  Q: { w: 0.55, s: [{ p: [[0.38, 0], [0.13, 0.1], [0, 0.5], [0.07, 0.9], [0.26, 1.01], [0.47, 0.8], [0.55, 0.4], [0.45, 0.07], [0.22, 0.02]] }, { p: [[0.26, 0.72], [0.56, 1.12]], k: 0.9 }] },
  R: { w: 0.52, s: [{ p: [[0.09, 0], [0.01, 1.05]] }, { p: [[-0.04, 0.06], [0.27, -0.02], [0.49, 0.15], [0.38, 0.41], [0.05, 0.55]] }, { p: [[0.18, 0.48], [0.55, 1.07]] }] },
  S: { w: 0.46, s: [{ p: [[0.52, 0.13], [0.37, -0.02], [0.13, 0.08], [0.08, 0.31], [0.27, 0.48], [0.42, 0.68], [0.34, 0.94], [0.12, 1.01], [-0.06, 0.86]] }] },
  T: { w: 0.45, s: [{ p: [[-0.07, 0.07], [0.56, -0.01]] }, { p: [[0.28, 0.02], [0.2, 1.07]] }] },
  U: { w: 0.53, s: [{ p: [[0.08, -0.03], [0.01, 0.48], [0.05, 0.89], [0.21, 1.01], [0.38, 0.87], [0.48, 0.46], [0.54, -0.06]] }] },
  V: { w: 0.5, s: [{ p: [[0.03, -0.03], [0.19, 1.03]] }, { p: [[0.57, -0.07], [0.18, 1.03]] }] },
  W: { w: 0.78, s: [{ p: [[0.03, -0.03], [0.14, 1.02]] }, { p: [[0.42, 0.18], [0.12, 1.01]] }, { p: [[0.41, 0.18], [0.46, 1.02]] }, { p: [[0.84, -0.07], [0.44, 1.02]] }] },
  X: { w: 0.52, s: [{ p: [[0.05, -0.03], [0.5, 1.05]] }, { p: [[0.56, -0.06], [-0.04, 1.06]] }] },
  Y: { w: 0.5, s: [{ p: [[0.03, -0.03], [0.24, 0.53]] }, { p: [[0.57, -0.07], [0.09, 1.07]] }] },
  Z: { w: 0.5, s: [{ p: [[-0.01, 0.05], [0.55, -0.02]] }, { p: [[0.5, 0.01], [0, 0.98]] }, { p: [[-0.05, 1], [0.53, 0.93]] }] },
  '.': { w: 0.13, s: [{ p: [[0, 0.93], [0.13, 0.97]], k: 1.3 }] },
  '&': { w: 0.56, s: [{ p: [[0.56, 1.02], [0.12, 0.28], [0.24, 0], [0.38, 0.14], [0.06, 0.62], [0.08, 0.94], [0.3, 0.98], [0.56, 0.58]] }] },
};

export interface BrushOptions {
  seed?: number;
  /** Half thickness of the brush, relative to cap height 100. */
  weight?: number;
  /** Edge roughness, 0–1. */
  rough?: number;
  /** Length of feathery spikes along the edges. */
  spike?: number;
  /** Forward lean. */
  slant?: number;
  /** Horizontal squeeze of the skeleton. */
  condense?: number;
  /** Space between letters. */
  tracking?: number;
  /** Per-letter wobble (rotation and baseline). */
  jitter?: number;
  /** Sideways sine distortion. */
  wave?: number;
  /** Offsets horizontal bands against each other. */
  slice?: number;
  /** Splits each stroke in this many dry bristles. 1 = solid. */
  bristles?: number;
  /** Per-letter [scale, dx, dy, rotation], used to hand-set the logo. */
  layout?: [number, number, number, number][];
  /** Rotation of the whole word, in radians. */
  tilt?: number;
}

export interface BrushStroke {
  left: Pt[];
  right: Pt[];
  dir: Pt[];
  capStart: number[];
  capEnd: number[];
  /** Position of this stroke on the 0–1 drawing timeline. */
  from: number;
  to: number;
}

export interface BrushWord {
  strokes: BrushStroke[];
  viewBox: string;
  width: number;
  height: number;
}

const DEFAULTS: Required<BrushOptions> = {
  seed: 7,
  weight: 9.4,
  rough: 0.2,
  spike: 0,
  slant: 0.27,
  condense: 0.94,
  tracking: 18,
  jitter: 1,
  wave: 0,
  slice: 0,
  bristles: 1,
  layout: [],
  tilt: 0,
};

function rng(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Evenly spaced samples along a Catmull-Rom curve (or a slightly bowed line). */
function sample(points: Pt[], step: number, bow: number): Pt[] {
  let pts = points;
  if (pts.length === 2) {
    const [a, b] = pts;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    pts = [a, [(a[0] + b[0]) / 2 - dy * bow, (a[1] + b[1]) / 2 + dx * bow], b];
  }
  const dense: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < 24; j++) {
      const t = j / 24;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (k: 0 | 1) =>
        0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3);
      dense.push([f(0), f(1)]);
    }
  }
  dense.push(pts[pts.length - 1]);

  const lengths = [0];
  for (let i = 1; i < dense.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  }
  const total = lengths[lengths.length - 1];
  const count = Math.max(3, Math.round(total / step));
  const out: Pt[] = [];
  let k = 0;
  for (let i = 0; i <= count; i++) {
    const target = (i / count) * total;
    while (k < lengths.length - 2 && lengths[k + 1] < target) k++;
    const span = lengths[k + 1] - lengths[k] || 1;
    const t = (target - lengths[k]) / span;
    out.push([dense[k][0] + (dense[k + 1][0] - dense[k][0]) * t, dense[k][1] + (dense[k + 1][1] - dense[k][1]) * t]);
  }
  return out;
}

/** Turns one centreline into a rough polygon strip. */
function inkStroke(line: Pt[], o: Required<BrushOptions>, k: number, rand: () => number, warp: (p: Pt) => Pt): Omit<BrushStroke, 'from' | 'to'> {
  const n = line.length - 1;
  const left: Pt[] = [];
  const right: Pt[] = [];
  const dir: Pt[] = [];
  let driftL = 0;
  let driftR = 0;
  for (let i = 0; i <= n; i++) {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(n, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const normal: Pt = [-d[1], d[0]];
    const u = i / n;
    // Chisel tip: thicker when the brush travels against its own angle.
    const chisel = 0.84 + 0.24 * Math.abs(Math.sin(Math.atan2(d[1], d[0]) + 0.55));
    const pressure = 0.9 + 0.2 * Math.sin(Math.PI * Math.min(1, u * 1.15)) - 0.16 * Math.max(0, (u - 0.82) / 0.18);
    const r = o.weight * k * chisel * pressure;
    driftL = driftL * 0.72 + (rand() - 0.5) * 0.9;
    driftR = driftR * 0.72 + (rand() - 0.5) * 0.9;
    const burr = () => (rand() < 0.08 ? rand() * 0.9 : 0);
    let l = r * (1 + o.rough * (driftL + (rand() - 0.5) * 0.42 + burr()));
    let q = r * (1 + o.rough * (driftR + (rand() - 0.5) * 0.42 + burr()));
    if (o.spike) {
      if (i % 2) l += o.spike * (0.45 + rand() * 0.9);
      else q += o.spike * (0.45 + rand() * 0.9);
    }
    const lean = o.spike ? (i % 2 ? 0.55 : 0) * o.spike : 0;
    left.push(warp([line[i][0] + normal[0] * l + d[0] * lean, line[i][1] + normal[1] * l + d[1] * lean]));
    right.push(warp([line[i][0] - normal[0] * q + d[0] * lean, line[i][1] - normal[1] * q + d[1] * lean]));
    dir.push(d);
  }
  // Ragged ends: a few long hairs and a couple of notches.
  const short = Math.min(1, n / 14);
  const cap = (reach: number, notch: number) => {
    const m = 6;
    return Array.from({ length: m }, (_, i) => {
      const belly = Math.sin((Math.PI * (i + 0.5)) / m) * o.weight * k * 0.22;
      return belly + (rand() < 0.42 ? -notch * rand() : reach * rand() * 0.9) * short;
    });
  };
  const reach = o.weight * k * 0.62;
  return { left, right, dir, capStart: cap(reach * 0.5, reach * 0.4), capEnd: cap(reach, reach * 1.1) };
}

export function buildWord(text: string, options: BrushOptions = {}): BrushWord {
  const o = { ...DEFAULTS, ...options };
  const rand = rng(o.seed * 7919 + text.length);
  const raw: Omit<BrushStroke, 'from' | 'to'>[] = [];
  const lengths: number[] = [];
  let pen = 0;

  const warp = (p: Pt): Pt => {
    let [x, y] = p;
    if (o.wave) x += o.wave * Math.sin(y * 0.24 + x * 0.02);
    if (o.slice) {
      const band = Math.floor((y + 14) / 11);
      const shift = [0.9, -0.7, 0.35, -1, 0.75, -0.4, 1, -0.85, 0.5, -0.6, 0.8, -0.3][((band % 12) + 12) % 12];
      x += shift * o.slice;
    }
    if (o.tilt) return [x * Math.cos(o.tilt) - y * Math.sin(o.tilt), x * Math.sin(o.tilt) + y * Math.cos(o.tilt)];
    return [x, y];
  };

  let index = -1;
  for (const char of text.toUpperCase()) {
    index++;
    if (char === ' ') {
      pen += 34;
      continue;
    }
    const glyph = GLYPHS[char];
    if (!glyph) continue;
    const [scale, dx, dy, turn] = o.layout[index] ?? [1, 0, 0, 0];
    const rot = (rand() - 0.5) * 0.07 * o.jitter + turn;
    const lift = (rand() - 0.5) * 5 * o.jitter + dy;
    const grow = (1 + (rand() - 0.5) * 0.07 * o.jitter) * scale;
    pen += dx;
    for (const stroke of glyph.s) {
      const placed = stroke.p.map(([gx, gy]): Pt => {
        const x = gx * 100 * o.condense * grow;
        const y = (gy * 100 - 50) * grow;
        const rx = x * Math.cos(rot) - y * Math.sin(rot);
        const ry = x * Math.sin(rot) + y * Math.cos(rot) + 50 + lift;
        return [pen + rx + (100 - ry) * o.slant, ry];
      });
      const line = sample(placed, o.spike ? 2.4 : 3, (rand() - 0.5) * 0.05);
      let len = 0;
      for (let i = 1; i < line.length; i++) len += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
      const k = stroke.k ?? 1;
      if (o.bristles > 1) {
        // Dry brush: parallel hairs with gaps, each starting and stopping on its own.
        for (let b = 0; b < o.bristles; b++) {
          const offset = ((b + 0.5) / o.bristles - 0.5) * 2 * o.weight * k;
          const cut0 = Math.floor(rand() * line.length * 0.12);
          const cut1 = line.length - Math.floor(rand() * line.length * 0.16);
          const hair = line.slice(cut0, Math.max(cut0 + 3, cut1)).map((p, i, all): Pt => {
            const a = all[Math.max(0, i - 1)];
            const c = all[Math.min(all.length - 1, i + 1)];
            const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
            return [p[0] - ((c[1] - a[1]) / l) * offset, p[1] + ((c[0] - a[0]) / l) * offset];
          });
          raw.push(inkStroke(hair, { ...o, weight: (o.weight / o.bristles) * 0.74, rough: 0.5 }, k, rand, warp));
          lengths.push(len / o.bristles);
        }
      } else {
        raw.push(inkStroke(line, o, k, rand, warp));
        lengths.push(len);
      }
    }
    pen += glyph.w * 100 * o.condense * grow + o.tracking;
  }

  const lift = 7;
  const total = lengths.reduce((sum, l) => sum + l + lift, 0) || 1;
  let cursor = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const strokes = raw.map((s, i): BrushStroke => {
    const from = cursor / total;
    cursor += lengths[i];
    const to = cursor / total;
    cursor += lift;
    for (const side of [s.left, s.right]) {
      for (const [x, y] of side) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    return { ...s, from, to };
  });
  const pad = 6;
  const width = maxX - minX + pad * 2;
  const height = maxY - minY + pad * 2;
  return { strokes, width, height, viewBox: `${(minX - pad).toFixed(1)} ${(minY - pad).toFixed(1)} ${width.toFixed(1)} ${height.toFixed(1)}` };
}

/** A single hand-pulled underline, `length` units long. */
export function buildUnderline(length: number, seed = 3, weight = 3.8): BrushWord {
  const o = { ...DEFAULTS, seed, weight, rough: 0.34 };
  const rand = rng(seed * 104729);
  const line = sample([[0, 6], [length * 0.3, 3.4], [length * 0.68, 4.6], [length, 1.2]], 4, 0);
  const ink = inkStroke(line, o, 1, rand, (p) => p);
  return { strokes: [{ ...ink, from: 0, to: 1 }], width: length + 12, height: 18, viewBox: `-6 -5 ${length + 12} 18` };
}

const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const at = (list: Pt[], i: number): Pt => {
  const k = Math.min(list.length - 2, Math.floor(i));
  return mix(list[k], list[k + 1], i - k);
};

/** Path data for the part of a stroke between a and b (0–1). */
export function strokePath(s: BrushStroke, a = 0, b = 1): string {
  if (b - a < 0.004) return '';
  const n = s.left.length - 1;
  const i0 = a * n;
  const i1 = b * n;
  const out: string[] = [];
  const add = (p: Pt) => out.push(`${p[0].toFixed(1)} ${p[1].toFixed(1)}`);

  add(at(s.left, i0));
  for (let i = Math.floor(i0) + 1; i < i1; i++) add(s.left[i]);
  const l1 = at(s.left, i1);
  const r1 = at(s.right, i1);
  const d1 = s.dir[Math.min(n, Math.round(i1))];
  add(l1);
  s.capEnd.forEach((e, i) => {
    const p = mix(l1, r1, (i + 0.5) / s.capEnd.length);
    add([p[0] + d1[0] * e, p[1] + d1[1] * e]);
  });
  add(r1);
  for (let i = Math.ceil(i1) - 1; i > i0; i--) add(s.right[i]);
  const r0 = at(s.right, i0);
  const l0 = at(s.left, i0);
  const d0 = s.dir[Math.min(n, Math.round(i0))];
  add(r0);
  s.capStart.forEach((e, i) => {
    const p = mix(r0, l0, (i + 0.5) / s.capStart.length);
    add([p[0] - d0[0] * e, p[1] - d0[1] * e]);
  });
  return `M${out.join('L')}Z`;
}

/** Full path data for a finished word. */
export function wordPath(word: BrushWord): string {
  return word.strokes.map((s) => strokePath(s)).join('');
}

/** Local 0–1 progress of a stroke for a global drawing window. */
export function strokeWindow(s: BrushStroke, from: number, to: number): [number, number] {
  const span = s.to - s.from;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  return [clamp((from - s.from) / span), clamp((to - s.from) / span)];
}

const LOGO = 'USAMA.';
const LOGO_BASE: BrushOptions = {
  seed: 21,
  weight: 11.6,
  slant: 0.36,
  condense: 1,
  tracking: 13,
  jitter: 0.4,
  rough: 0.17,
  tilt: -0.13,
  layout: [[1.12, 0, 4, 0.02], [0.86, -5, 2, -0.05], [0.98, -7, 0, 0.02], [1.14, 1, -3, 0], [1.02, -1, 3, 0.04], [1.05, -4, 0, 0]],
};

/** The wordmark, painted seven different ways. Index 0 is the resting version. */
const LOGO_RECIPES: BrushOptions[] = [
  {},
  { spike: 7, rough: 0.1, weight: 9.6 },
  { slice: 5.2, rough: 0.12 },
  { bristles: 5, weight: 12.4 },
  { wave: 4.4, rough: 0.22 },
  { weight: 14.6, rough: 0.3 },
  { bristles: 3, wave: 2.6, weight: 11.8 },
];

export interface LogoVariant {
  d: string;
}

let logoCache: { variants: LogoVariant[]; viewBox: string; ratio: number } | null = null;

/** All variants share one viewBox so they swap in place. */
export function getLogo() {
  if (logoCache) return logoCache;
  const base = buildWord(LOGO, LOGO_BASE);
  const variants = LOGO_RECIPES.map((r) => ({ d: wordPath(buildWord(LOGO, { ...LOGO_BASE, ...r })) }));
  logoCache = { variants, viewBox: base.viewBox, ratio: base.width / base.height };
  return logoCache;
}
