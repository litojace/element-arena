/**
 * A short jump of current (chapter 7): from one thing to another a hand or
 * two away, bent as little as so short a way allows. The storm's own bolts
 * are coilworks-sky.ts's `lightning`.
 */
import { css, pen, rng, type Ctx, type RGB } from "./brush";

type Pt = readonly [number, number];

export interface SparkLook {
  col: RGB;
  core: RGB;
  /** The core's width where it starts, for pen(); it thins to its tip. */
  w: number;
  /** Side arms. */
  forks?: number;
}

export function spark(
  c: Ctx,
  seed: number,
  [x0, y0]: Pt,
  [x1, y1]: Pt,
  { col, core, w, forks = 1 }: SparkLook,
) {
  const r = rng(seed);
  const len = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(4, Math.round(len / 13));
  const [nx, ny] = [-(y1 - y0) / len, (x1 - x0) / len];
  // Each bend goes the other way from the last.
  const pts = Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    const off =
      i === 0 || i === n
        ? 0
        : (i % 2 ? 1 : -1) * len * (0.04 + r() * 0.09) + (r() - 0.5) * 3;
    return [x0 + (x1 - x0) * t + nx * off, y0 + (y1 - y0) * t + ny * off];
  });
  c.save();
  c.lineCap = c.lineJoin = "round";
  for (const [k, stroke, blur] of [
    [5, css(col, 0.55), 5],
    [1, css(core, 0.98), 0],
  ] as const) {
    c.filter = blur ? `blur(${blur}px)` : "none";
    c.strokeStyle = stroke;
    for (let i = 1; i < pts.length; i++) {
      c.lineWidth = pen(w * k * (1.1 - (0.75 * i) / n));
      c.beginPath();
      c.moveTo(...pts[i - 1]);
      c.lineTo(...pts[i]);
      c.stroke();
    }
  }
  c.restore();
  const ang = Math.atan2(y1 - y0, x1 - x0);
  for (let f = 0; f < forks; f++) {
    const [fx, fy] = pts[1 + Math.floor(r() * (n - 2))];
    const a = ang + (f % 2 ? 1 : -1) * (0.5 + r() * 0.4),
      l = len * (0.28 + r() * 0.18);
    spark(
      c,
      seed + 101 + f,
      [fx, fy],
      [fx + Math.cos(a) * l, fy + Math.sin(a) * l],
      {
        col,
        core,
        w: w * 0.6,
        forks: 0,
      },
    );
  }
}
