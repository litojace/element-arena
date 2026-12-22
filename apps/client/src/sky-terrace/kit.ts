/** The Sky Terrace's shared drawing kit: a piece of its atlas, and the small
 * strokes several of its pieces are drawn with. */
export type Ctx = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
export function ellipsePath(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
}
export function speckle(
  ctx: Ctx,
  r: () => number,
  x0: number,
  y0: number,
  w: number,
  h: number,
  n: number,
  light: string,
  dark: string,
  size = 1.2,
) {
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * w,
      y = y0 + r() * h,
      s = size * (0.4 + r());
    ctx.fillStyle = r() < 0.5 ? light : dark;
    ctx.fillRect(x, y, s, s);
  }
}
export function crackLine(
  ctx: Ctx,
  r: () => number,
  x: number,
  y: number,
  a: number,
  steps: number,
  len: number,
  width: number,
  color: string,
) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 0; i < steps; i++) {
    a += (r() - 0.5) * 0.9;
    x += Math.cos(a) * len * (0.6 + r() * 0.6);
    y += Math.sin(a) * len * (0.6 + r() * 0.6);
    ctx.lineTo(x, y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export interface TerracePiece {
  name: string;
  w: number;
  h: number;
  /** Its anchor, as fractions of its size. */
  ox: number;
  oy: number;
  /** Stored at this share of the atlas density (big soft pieces: less memory). */
  res: number;
  draw: (ctx: Ctx, k: number) => void;
}
/** Adds a piece to the atlas's list. */
export type AddPiece = (
  name: string,
  w: number,
  h: number,
  ox: number,
  oy: number,
  draw: TerracePiece["draw"],
  res?: number,
) => void;
