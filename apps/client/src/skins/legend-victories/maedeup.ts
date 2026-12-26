import { smoothstep } from "../../animation/fade-curves";
import { easeOut, pop, span } from "../fx-timing";
import { faded } from "../signature/pens";
import {
  contactShadow,
  curveAt,
  solidShape,
  stageAt,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";
import { drawButterflyKnot } from "./butterfly-knot";
import {
  BLUE,
  cord,
  GREEN,
  loop,
  RED,
  tassel,
  WHITE,
  YELLOW,
  type Silk,
  type Tassel,
} from "./silk-cord";

/**
 * Arirang's victory: silk cords in the five colours run up from the floor
 * behind the winner, loop over and under each other and pull tight into a
 * great maedeup, the knot of a norigae. The tug runs on down its blue cords,
 * and at each end a butterfly knot ties itself and opens its wings.
 *
 * Seconds: one pair of loops after the other, all run by 0.98, tight at 1.08;
 * the butterflies are tied from 1.02 to 1.4, the tassels down by 1.55; it
 * fades from 1.9.
 */
const LENGTH = 2.3;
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
const TASSELS: Tassel[] = [
  { x: -55, y: -27, long: 25, silk: WHITE, at: 0.88 },
  { x: 55, y: -27, long: 25, silk: WHITE, at: 0.93 },
  { x: -117, y: -55, long: 29, silk: BLUE, at: 1.24 },
  { x: 117, y: -55, long: 29, silk: BLUE, at: 1.29 },
];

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
  still: 1.6,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, _flat, plain = false) {
    const s = stageAt(x, y, sc),
      g = faded(under, 1 - smoothstep(1.9, LENGTH, t)),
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
    for (const way of [-1, 1]) drawButterflyKnot(g, s, way, t, 1.02, plain);
    for (const hung of TASSELS) tassel(g, s, hung, t);
  },
};
