/** What every part of the film draws with: time curves, layers, snow. */
export type G = CanvasRenderingContext2D;

export const W = 1080;
export const H = 1920;
/** Still pictures are painted at this many pixels a unit: the camera leans
 *  in to about twice the film's size. */
export const STILL = 2;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 before `a`, 1 after `b`, smooth between. */
export const ease = (t: number, a: number, b: number) => {
  const k = clamp01((t - a) / (b - a));
  return k * k * (3 - 2 * k);
};
/** 0 → 1 → 0 across `a`..`b`. */
export const bump = (t: number, a: number, b: number) =>
  t <= a || t >= b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI);
/** A thrown arc: 0 at `a` and `b`, 1 at the top. */
export const arc = (t: number, a: number, b: number) => {
  const k = (t - a) / (b - a);
  return k <= 0 || k >= 1 ? 0 : 4 * k * (1 - k);
};
/** Up to 1 with a small overshoot, then settled. */
export const spring = (t: number, a: number, len = 0.5) => {
  const k = (t - a) / len;
  if (k <= 0) return 0;
  return 1 - Math.exp(-5 * k) * Math.cos(k * 7.5);
};
/** A steady number in 0..1 for `i`. */
export const hash = (i: number, salt = 0) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Smooth noise along a line, 0..1. */
export const wave = (x: number, salt = 0) => {
  const i = Math.floor(x);
  return lerp(hash(i, salt), hash(i + 1, salt), ease(x - i, 0, 1));
};

export function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const g = c.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  return { c, g };
}
/** A still of the whole world, painted once at STILL pixels a unit. */
export function still(draw: (g: G) => void) {
  const { c, g } = canvas(W * STILL, H * STILL);
  g.scale(STILL, STILL);
  draw(g);
  return c;
}
export const putStill = (g: G, c: HTMLCanvasElement) =>
  g.drawImage(c, 0, 0, W, H);

export async function picture(url: string) {
  const im = new Image();
  im.src = url;
  await im.decode();
  return im;
}

/**
 * Snow lying on top of whatever `c` shows, `thick` px deep at most: on every
 * edge that faces up (or only each column's first, `once`), uneven, white
 * on top and blue where it turns under.
 */
export function snowOn(
  c: HTMLCanvasElement,
  thick: number,
  o: { once?: boolean; salt?: number; gap?: number; above?: number } = {},
) {
  const { width: w, height: h } = c;
  const src = c.getContext("2d")!.getImageData(0, 0, w, h).data;
  const out = canvas(w, h);
  const snow = out.g.createImageData(w, h);
  const above = o.above ?? thick * 0.35;
  for (let x = 0; x < w; x++) {
    const n =
      0.55 * wave(x / (thick * 2.6), o.salt) +
      0.45 * wave(x / (thick * 1.1), (o.salt ?? 0) + 5);
    const deep = thick * (0.35 + 0.75 * n);
    let clear = thick;
    for (let y = 0; y < h; y++) {
      const solid = src[(y * w + x) * 4 + 3] > 120;
      if (!solid) {
        clear++;
        continue;
      }
      if (clear >= (o.gap ?? thick)) {
        for (let d = -above; d < deep; d++) {
          const yy = Math.round(y + d);
          if (yy < 0 || yy >= h) continue;
          const k = clamp01((d + above) / (deep + above));
          const at = (yy * w + x) * 4;
          snow.data[at] = lerp(255, 196, k * k);
          snow.data[at + 1] = lerp(255, 212, k * k);
          snow.data[at + 2] = lerp(255, 240, k * k);
          snow.data[at + 3] = 255;
        }
        if (o.once) break;
      }
      clear = 0;
    }
  }
  out.g.putImageData(snow, 0, 0);
  // Columns rounded into one soft mass: blurred, then its edge kept firm.
  const soft = canvas(w, h);
  soft.g.filter = `blur(${thick * 0.16}px)`;
  soft.g.drawImage(out.c, 0, 0);
  const d = soft.g.getImageData(0, 0, w, h);
  for (let i = 3; i < d.data.length; i += 4)
    d.data[i] = clamp01((d.data[i] - 90) / 70) * 255;
  soft.g.filter = "none";
  soft.g.putImageData(d, 0, 0);
  return soft.c;
}

export function ellipse(
  g: G,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string | CanvasGradient,
) {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2);
  g.fill();
}
/** A round light, brightest in the middle, added to what is under it. */
export function glow(
  g: G,
  x: number,
  y: number,
  r: number,
  rgb: string,
  alpha: number,
) {
  if (alpha <= 0 || r <= 0) return;
  const f = g.createRadialGradient(x, y, 0, x, y, r);
  f.addColorStop(0, `rgba(${rgb},${alpha})`);
  f.addColorStop(0.35, `rgba(${rgb},${alpha * 0.42})`);
  f.addColorStop(1, `rgba(${rgb},0)`);
  g.save();
  g.globalCompositeOperation = "lighter";
  g.fillStyle = f;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}
