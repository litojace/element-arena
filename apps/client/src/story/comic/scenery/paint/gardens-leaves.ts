/**
 * The hedges' leaves near enough to count (gardens-close.ts,
 * gardens-maze-lane.ts, gardens-topiary.ts), by daylight colours.
 */
import {
  clamp01,
  css,
  fbm,
  ink,
  mix,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { rod, type Pt } from "./gardens-build";
import { GARDEN } from "./gardens-palette";

/** A hedge's green for `light` 0, in its own shade, to 1, in the light. */
export const leafGreen = (light: number): RGB =>
  light < 0.45
    ? mix(GARDEN.hedgeDeep, GARDEN.hedge, light / 0.45)
    : mix(GARDEN.hedge, GARDEN.hedgeLit, (light - 0.45) / 0.55);

/** One leaf of a hedge near the eye, `s` long, its midrib a lighter line. */
export function leaf(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  a: number,
  col: RGB,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(-s / 2, 0);
  c.quadraticCurveTo(-s * 0.05, -s * 0.36, s / 2, 0);
  c.quadraticCurveTo(-s * 0.05, s * 0.36, -s / 2, 0);
  c.fillStyle = css(col);
  c.fill();
  ink(c, 0.9, 0.38);
  c.beginPath();
  c.moveTo(-s * 0.42, 0);
  c.lineTo(s * 0.32, 0);
  rod(c, 1.3, css(tone(col, 0.22), 0.5));
  c.restore();
}

/**
 * Leaves all over `box`, the deepest coat first, each lit by where it is
 * (0 dark to 1): clip to the shape they grow on before.
 */
export function coat(
  c: Ctx,
  box: { x: number; y: number; w: number; h: number },
  seed: number,
  size: number,
  light: (x: number, y: number) => number,
) {
  const { x: x0, y: y0, w, h } = box;
  const r = rng(seed);
  // Three coats, the deepest first: what shows between leaves is leaves.
  for (const [coat, dim] of [
    [0, -0.42],
    [1, -0.16],
    [2, 0],
  ] as const) {
    const step = size * (coat === 2 ? 0.72 : 0.62);
    for (let y = y0 - step; y < y0 + h + step; y += step)
      for (let x = x0 - step; x < x0 + w + step; x += step) {
        if (coat === 2 && r() < 0.22) continue;
        const [px, py] = [x + (r() - 0.5) * size, y + (r() - 0.5) * size];
        const clump = fbm(px / 120, py / 90, seed + 3, 3) - 0.5;
        const l = clamp01(light(px, py) + clump * 0.9 + (r() - 0.5) * 0.24);
        const col = leafGreen(l);
        leaf(
          c,
          px,
          py,
          size * (0.75 + r() * 0.5),
          -0.9 + (r() - 0.5) * 2.4,
          tone(col, dim),
        );
      }
  }
}

/** `pts` grown over with leaves, `light` from 0 at its foot to 1. */
export function grown(
  c: Ctx,
  pts: readonly Pt[],
  seed: number,
  size: number,
  light: (v: number) => number,
) {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)],
    [w, h] = [Math.max(...xs) - x0, Math.max(...ys) - y0];
  trace(c, pts);
  c.fillStyle = css(tone(GARDEN.hedgeDeep, -0.35));
  c.fill();
  c.save();
  trace(c, pts);
  c.clip();
  coat(c, { x: x0, y: y0, w, h }, seed, size, (_, y) => light((y - y0) / h));
  c.restore();
}

/** Sprigs past a clipped edge from `a` to `b`, so it isn't a ruled line. */
export function sprigs(
  c: Ctx,
  a: Pt,
  b: Pt,
  size: number,
  seed: number,
  light: RGB,
) {
  const r = rng(seed);
  const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (size * 0.42));
  for (let i = 0; i <= n; i++) {
    const t = (i + r() * 0.8) / n;
    leaf(
      c,
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t + (r() - 0.6) * size * 0.5,
      size * (0.7 + r() * 0.45),
      -Math.PI / 2 + (r() - 0.5) * 2.1,
      tone(light, (r() - 0.6) * 0.4),
    );
  }
}
