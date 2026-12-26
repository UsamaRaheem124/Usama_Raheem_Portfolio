interface Drip {
  x: number;
  y: number;
  end: number;
  r: number;
  color: string;
}

/** Spray paint on a canvas: a soft core, speckled overspray and the odd drip. */
export class Spray {
  color = '#ff00ff';
  size = 24;

  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private width = 0;
  private height = 0;
  private last: { x: number; y: number } | null = null;
  private drips: Drip[] = [];
  private sprite: { key: string; image: HTMLCanvasElement } | null = null;
  private history: HTMLCanvasElement[] = [];

  constructor(
    private canvas: HTMLCanvasElement,
    private drippy = true,
  ) {
    this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    this.resize();
  }

  /** Matches the canvas to its box and keeps whatever is already painted. */
  resize() {
    const { offsetWidth: w, offsetHeight: h } = this.canvas;
    if (!w || !h || (w === this.width && h === this.height)) return;
    const old = this.width ? this.copy() : null;
    const oldW = this.width;
    const oldH = this.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (old) this.ctx.drawImage(old, 0, 0, oldW, oldH);
  }

  begin(x: number, y: number) {
    this.last = { x, y };
    for (let i = 0; i < 3; i++) this.dab(x, y);
  }

  move(x: number, y: number) {
    if (!this.last) return this.begin(x, y);
    const dx = x - this.last.x;
    const dy = y - this.last.y;
    const step = Math.max(2, this.size * 0.16);
    const n = Math.min(400, Math.ceil(Math.hypot(dx, dy) / step));
    for (let i = 1; i <= n; i++) this.dab(this.last.x + (dx * i) / n, this.last.y + (dy * i) / n);
    this.last = { x, y };
  }

  end() {
    this.last = null;
  }

  /** Call every frame: keeps spraying while held still and moves the drips. */
  tick(held: boolean) {
    if (held && this.last) this.dab(this.last.x, this.last.y);
    const { ctx } = this;
    ctx.globalAlpha = 1;
    this.drips = this.drips.filter((d) => {
      const speed = 0.7 + d.r * 0.55;
      d.y += speed;
      d.r *= 0.9965;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, 6.2832);
      ctx.fill();
      return d.y < d.end;
    });
  }

  /** Lets paint evaporate a little. */
  fade(amount: number) {
    const { ctx } = this;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = amount;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  clear() {
    this.drips = [];
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  remember() {
    this.history.push(this.copy());
    if (this.history.length > 8) this.history.shift();
  }

  undo() {
    const previous = this.history.pop();
    if (!previous) return this.history.length;
    this.clear();
    this.ctx.drawImage(previous, 0, 0, this.width, this.height);
    return this.history.length;
  }

  toBlob(background: string): Promise<Blob | null> {
    const out = this.copy(background);
    return new Promise((resolve) => out.toBlob(resolve, 'image/png'));
  }

  private copy(background?: string) {
    const c = document.createElement('canvas');
    c.width = this.canvas.width;
    c.height = this.canvas.height;
    const ctx = c.getContext('2d') as CanvasRenderingContext2D;
    if (background) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, c.width, c.height);
    }
    ctx.drawImage(this.canvas, 0, 0);
    return c;
  }

  private core() {
    const key = this.color + this.size;
    if (this.sprite?.key === key) return this.sprite.image;
    const r = this.size;
    const image = document.createElement('canvas');
    image.width = image.height = r * 2;
    const ctx = image.getContext('2d') as CanvasRenderingContext2D;
    const g = ctx.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, this.color);
    g.addColorStop(0.42, `${this.color}cc`);
    g.addColorStop(0.72, `${this.color}33`);
    g.addColorStop(1, `${this.color}00`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, r * 2, r * 2);
    this.sprite = { key, image };
    return image;
  }

  private dab(x: number, y: number) {
    const { ctx, size } = this;
    ctx.globalAlpha = 0.34;
    ctx.drawImage(this.core(), x - size, y - size);
    ctx.fillStyle = this.color;
    const specks = Math.round(size * 0.75);
    for (let i = 0; i < specks; i++) {
      const angle = Math.random() * 6.2832;
      const spread = Math.sqrt(-2 * Math.log(1 - Math.random() * 0.997)) * size * 0.46;
      const r = Math.random() < 0.05 ? 0.9 + Math.random() * 0.9 : 0.35 + Math.random() * 0.6;
      ctx.globalAlpha = 0.45 + Math.random() * 0.5;
      ctx.beginPath();
      ctx.arc(x + Math.cos(angle) * spread, y + Math.sin(angle) * spread, r, 0, 6.2832);
      ctx.fill();
    }
    if (this.drippy && this.drips.length < 26 && Math.random() < 0.012) {
      this.drips.push({
        x: x + (Math.random() - 0.5) * size * 0.7,
        y: y + size * 0.3,
        end: y + size * (1.6 + Math.random() * 4.5),
        r: 1.3 + Math.random() * size * 0.055,
        color: this.color,
      });
    }
  }
}
