import { leave, mix, pop, span } from "../fx-timing";
import { faded } from "../signature/pens";
import {
  solidShape,
  TAU,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/** Arirang's silk (maedeup.ts, butterfly-knot.ts): the five colours, a cord,
 *  a loop of it and a tassel. */
export interface Silk {
  ink: number;
  base: number;
  lit: number;
}
export const RED: Silk = { ink: 0x5a0f22, base: 0xe23a4a, lit: 0xff9a98 };
export const BLUE: Silk = { ink: 0x122a5e, base: 0x2f6fd0, lit: 0x9cc8ff };
export const YELLOW: Silk = { ink: 0x6a3f06, base: 0xf7bd34, lit: 0xfff0a4 };
export const WHITE: Silk = { ink: 0x5a5470, base: 0xf6f0e6, lit: 0xffffff };
export const GREEN: Silk = { ink: 0x12432e, base: 0x2f9d68, lit: 0x9deabc };

/** A loop of cord from the knot's middle out to `far`, `wide` across. */
export const loop = (far: Pt, wide: number): Pt[] => {
  const l = Math.hypot(far.x, far.y),
    ux = far.x / l,
    uy = far.y / l;
  return Array.from({ length: 21 }, (_, i) => {
    const a = (i / 20) * TAU,
      out = ((1 - Math.cos(a)) / 2) ** 0.85 * l,
      across = Math.sin(a) * wide * (0.45 + 0.55 * ((1 - Math.cos(a)) / 2));
    return { x: ux * out - uy * across, y: uy * out + ux * across };
  });
};
/** A tassel: where it hangs, how long, and when it drops. */
export interface Tassel {
  x: number;
  y: number;
  long: number;
  silk: Silk;
  at: number;
}
/** A silk cord along `path`: ink, silk, light along its top, and its twist. */
export function cord(
  g: G,
  s: Stage,
  path: Pt[],
  w: number,
  silk: Silk,
  plain: boolean,
) {
  if (path.length < 2) return;
  const at = path.map(s.at);
  g.lineStyle((w + 3) * s.u, silk.ink).strokePoints(at);
  g.lineStyle(w * s.u, silk.base).strokePoints(at);
  g.lineStyle(w * 0.3 * s.u, silk.lit).strokePoints(
    at.map((p) => ({ x: p.x - w * 0.16 * s.u, y: p.y - w * 0.2 * s.u })),
  );
  if (plain) return;
  g.lineStyle(0.9 * s.u, silk.ink, 0.5);
  for (let i = 0; i < at.length - 1; i++) {
    const a = at[i],
      b = at[i + 1],
      l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      n = Math.max(1, Math.round(l / (4.4 * s.u)));
    for (let j = 0; j < n; j++) {
      const k = (j + 0.5) / n,
        x = mix(a.x, b.x, k),
        y = mix(a.y, b.y, k),
        ux = ((b.x - a.x) / l) * w * 0.42 * s.u,
        uy = ((b.y - a.y) / l) * w * 0.42 * s.u;
      g.strokePoints([
        { x: x - uy - ux * 0.5, y: y + ux - uy * 0.5 },
        { x: x + uy + ux * 0.5, y: y - ux + uy * 0.5 },
      ]);
    }
  }
}
/** It drops at `hung.at`, and is drawn up small from `to`. */
export function tassel(
  g: G,
  s: Stage,
  { x, y, long: full, silk, at }: Tassel,
  t: number,
  to: number,
) {
  const k = pop(span(t, at, at + 0.26)),
    size = leave(t, to, to + 0.2);
  if (k <= 0 || size <= 0.02) return;
  s = { ...s, u: s.u * size };
  g = faded(g, Math.min(1, k * 2));
  const a = 0.13 * Math.sin(t * 4.6 + at * 21),
    p = turned(s.at({ x, y }), a, s.u),
    q = turned(p(0, 10), a * 1.7, s.u),
    long = mix(9, full, k);
  cord(g, { ...s, at: (o) => o }, [p(0, 0), p(0, 8)], 2.6, YELLOW, true);
  solidShape(
    g,
    [
      q(-4, 4),
      q(4, 4),
      q(6.4, long),
      q(3, long + 2),
      q(0, long),
      q(-3, long + 2),
      q(-6.4, long),
    ],
    silk.base,
    silk.ink,
    1.3 * s.u,
  );
  g.lineStyle(1 * s.u, silk.lit, 0.9);
  for (const d of [-3.4, -0.4]) g.strokePoints([q(d * 0.6, 6), q(d, long - 1)]);
  g.lineStyle(1 * s.u, silk.ink, 0.6);
  for (const d of [1.6, 3.8]) g.strokePoints([q(d * 0.6, 6), q(d, long - 1)]);
  // A jade bead with a gold cap.
  solidShape(
    g,
    [q(-4.6, 0), q(0, -4), q(4.6, 0), q(4, 5), q(-4, 5)],
    0x63c9a0,
    0x12432e,
    1.2 * s.u,
  );
  g.lineStyle(2 * s.u, YELLOW.base).strokePoints([q(-4.4, 5), q(4.4, 5)]);
}
