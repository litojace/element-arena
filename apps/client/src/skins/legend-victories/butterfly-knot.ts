import { easeOut, leave, mix, pop, span } from "../fx-timing";
import {
  curveAt,
  solidShape,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import { BLUE, cord, GREEN, loop, RED, WHITE, YELLOW } from "./silk-cord";

/**
 * The butterfly knot (nabi maedeup) at the end of a blue cord (maedeup.ts):
 * the cord runs out from the great knot, ties itself, and four loops open
 * like wings that beat once or twice. From `to` they fold, and the cord runs
 * back.
 */
/** Where its body is, on the right. */
const BODY: Pt = { x: 117, y: -66 };
/** The cord to it, from the great knot's blue loop. */
const LEAD: Pt[] = [
  { x: 82, y: -68 },
  { x: 92, y: -60 },
  { x: 104, y: -60 },
  { x: 113, y: -65 },
];
/** Its wings on one side: how far out, how wide, and their silk. */
const WINGS = [
  { far: { x: 20, y: 13 }, wide: 7.6, silk: WHITE },
  { far: { x: 23, y: -17 }, wide: 9.6, silk: RED },
];

export function drawButterflyKnot(
  g: G,
  s: Stage,
  way: number,
  t: number,
  [from, to]: [number, number],
  plain: boolean,
) {
  const run =
    easeOut(span(t, from, from + 0.14)) * leave(t, to + 0.12, to + 0.24);
  if (run <= 0.02) return;
  cord(
    g,
    s,
    Array.from({ length: 8 }, (_, i) => {
      const p = curveAt(LEAD, (run * i) / 7);
      return { x: way * p.x, y: p.y };
    }),
    4.6,
    BLUE,
    plain,
  );
  const open = pop(span(t, from + 0.12, from + 0.38)) * leave(t, to, to + 0.18);
  if (open <= 0.03) return;
  // The wings beat: narrower, then full again.
  const beat = 1 - 0.16 * Math.max(0, Math.sin((t - from) * 9)) * run,
    bob = 1.2 * Math.sin(t * 4 + way);
  for (const { far, wide, silk } of WINGS)
    for (const side of [-1, 1])
      cord(
        g,
        s,
        loop(
          { x: side * far.x * beat * open, y: far.y * open },
          wide * open,
        ).map((p) => ({ x: way * BODY.x + p.x, y: BODY.y + bob + p.y })),
        4.2,
        silk,
        plain,
      );
  // Its body: a small knot on its point, and two feelers.
  const o = s.at({ x: way * BODY.x, y: BODY.y + bob }),
    p = turned(o, Math.PI / 4, s.u * mix(0.5, 1, open));
  for (const side of [-1, 1])
    g.lineStyle(1.9 * s.u, GREEN.ink).strokePoints([
      { x: o.x + side * 1.5 * s.u, y: o.y - 5 * s.u },
      { x: o.x + side * 3 * s.u, y: o.y - 13 * open * s.u },
      { x: o.x + side * 7 * s.u, y: o.y - 18 * open * s.u },
    ]);
  for (const [r, silk] of [
    [6.2, GREEN],
    [3, YELLOW],
  ] as const)
    solidShape(
      g,
      [p(-r, -r), p(r, -r), p(r, r), p(-r, r)],
      silk.base,
      silk.ink,
      1.3 * s.u,
    );
}
