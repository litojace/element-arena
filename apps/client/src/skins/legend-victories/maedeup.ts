import { smoothstep } from "../../animation/fade-curves";
import { easeOut, mix, pop, span } from "../fx-timing";
import { faded } from "../signature/pens";
import {
  contactShadow,
  curveAt,
  solidShape,
  stageAt,
  TAU,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";

/**
 * Arirang's victory: silk cords in the five colours run up from the floor
 * behind the winner, loop over and under each other and pull tight into a
 * great maedeup, the knot of a norigae, its tassels swinging.
 *
 * Seconds: one pair of loops after the other, all run by 0.98, tight at 1.08,
 * the tassels down by 1.29; it
 * fades from 1.6.
 */
const LENGTH = 2;
interface Silk {
  ink: number;
  base: number;
  lit: number;
}
const RED: Silk = { ink: 0x5a0f22, base: 0xe23a4a, lit: 0xff9a98 };
const BLUE: Silk = { ink: 0x122a5e, base: 0x2f6fd0, lit: 0x9cc8ff };
const YELLOW: Silk = { ink: 0x6a3f06, base: 0xf7bd34, lit: 0xfff0a4 };
const WHITE: Silk = { ink: 0x5a5470, base: 0xf6f0e6, lit: 0xffffff };
const GREEN: Silk = { ink: 0x12432e, base: 0x2f9d68, lit: 0x9deabc };

/** A loop of cord from the knot's middle out to `far`, `wide` across. */
const loop = (far: Pt, wide: number): Pt[] => {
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
const MID: Pt = { x: 0, y: -64 };
const LOOPS: { far: Pt; wide: number; silk: Silk; at: number }[] = [
  { far: { x: 84, y: -4 }, wide: 17, silk: BLUE, at: 0.08 },
  { far: { x: -84, y: -4 }, wide: 17, silk: BLUE, at: 0.08 },
  { far: { x: 55, y: 31 }, wide: 17, silk: YELLOW, at: 0.26 },
  { far: { x: -55, y: 31 }, wide: 17, silk: YELLOW, at: 0.26 },
  { far: { x: 56, y: -36 }, wide: 17, silk: RED, at: 0.44 },
  { far: { x: -56, y: -36 }, wide: 17, silk: RED, at: 0.44 },
  { far: { x: 0, y: -46 }, wide: 16, silk: GREEN, at: 0.6 },
];

/** The tassels, where they hang off the loops: each with its length, and when
 *  it drops. */
const TASSELS = [
  { x: -55, y: -24, long: 24, silk: WHITE, at: 0.88 },
  { x: 55, y: -24, long: 24, silk: WHITE, at: 0.93 },
  { x: -84, y: -55, long: 25, silk: BLUE, at: 0.98 },
  { x: 84, y: -55, long: 25, silk: BLUE, at: 1.03 },
];

/** A silk cord along `path`: ink, silk, light along its top, and its twist. */
function cord(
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
function tassel(
  g: G,
  s: Stage,
  { x, y, long: full, silk, at }: (typeof TASSELS)[number],
  t: number,
) {
  const k = pop(span(t, at, at + 0.26));
  if (k <= 0) return;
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
/** The heart of the knot, where every cord goes over and under the next: a
 *  square on its point, three strands each way, drawn tight as they are
 *  pulled. */
function heart(g: G, s: Stage, k: number) {
  if (k <= 0) return;
  const p = turned(s.at(MID), Math.PI / 4, s.u * (1.5 - 0.5 * k)),
    fill = faded(g, Math.min(1, k * 2)),
    CELL = 7.4;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const at = (x: number, y: number) => p(i * CELL + x, j * CELL + y),
        // Over one way, then the other, like a basket.
        over = (i + j) % 2 === 0,
        a = over ? CELL / 2 + 0.6 : CELL / 2 - 0.4,
        b = over ? CELL / 2 - 0.4 : CELL / 2 + 0.6;
      solidShape(
        fill,
        [at(-a, -b), at(a, -b), at(a, b), at(-a, b)],
        over ? RED.base : YELLOW.base,
        over ? RED.ink : YELLOW.ink,
        1.2 * s.u,
      );
      fill
        .lineStyle(1.3 * s.u, over ? RED.lit : YELLOW.lit, 0.9)
        .strokePoints(
          over
            ? [at(-a + 1.4, -1), at(a - 1.4, -1)]
            : [at(-1, -b + 1.4), at(-1, b - 1.4)],
        );
    }
}
export const MAEDEUP: DrawnVictory = {
  length: LENGTH,
  still: 1.4,
  reach: { w: 204, h: 136, feet: 0.73 },
  draw(under, x, y, sc, t, _flat, plain = false) {
    const s = stageAt(x, y, sc),
      g = faded(under, 1 - smoothstep(1.6, LENGTH, t)),
      // Loose while it is tied, then pulled tight with a tug.
      tight = pop(span(t, 0.88, 1.08)),
      loose = 1.03 - 0.03 * tight,
      sway = 1.2 * Math.sin(t * 3.4) * span(t, 1.08, 1.25);
    contactShadow(g, s, { x: 0, y: 0, w: 60 }, 0.5 * span(t, 0.1, 0.4));
    // The ends run up off the floor to the middle.
    for (const way of [-1, 1]) {
      const end: Pt[] = [
          { x: way * 40, y: 0 },
          { x: way * 24, y: -18 },
          { x: way * 12, y: -44 },
          { x: way * 3, y: -62 },
        ],
        k = easeOut(span(t, 0, 0.16));
      if (k > 0)
        cord(
          g,
          s,
          Array.from({ length: 12 }, (_, i) => curveAt(end, (k * i) / 11)),
          5,
          RED,
          plain,
        );
    }
    for (const { far, wide, silk, at } of LOOPS) {
      const run = easeOut(span(t, at, at + 0.38));
      if (run <= 0) continue;
      const line = loop(
          { x: far.x * loose, y: Math.max(far.y * loose, -46) },
          wide * loose,
        ),
        path = Array.from({ length: 25 }, (_, i) =>
          curveAt(line, (run * i) / 24),
        ).map((p) => ({
          x: MID.x + p.x,
          y: MID.y + p.y + (sway * p.x) / 60,
        }));
      cord(g, s, path, 6.4, silk, plain);
    }
    heart(g, s, tight);
    for (const hung of TASSELS) tassel(g, s, hung, t);
  },
};
