import { smoothstep } from "../../animation/fade-curves";
import { hash, mix, pop, span } from "../fx-timing";
import { faded } from "../signature/pens";
import {
  contactShadow,
  disc,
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
 * Arirang's victory: the fan dance. Seven great silk fans with feathered rims
 * snap open one after the other behind the winner into a peony, and a wave
 * runs round them.
 *
 * Seconds: open by 0.75, a wave to 1.3; they fade from 1.6.
 */
const LENGTH = 2;
const PINK = { ink: 0x7a1f4c, base: 0xff8fb6, lit: 0xffd9e6, deep: 0xe8407f };
const RIB = { ink: 0x5a2a12, base: 0xd9963f };
const FANS = 7;

function fan(g: G, s: Stage, i: number, t: number, plain: boolean) {
  const u = (i / (FANS - 1)) * 2 - 1,
    open = pop(span(t, 0.06 + Math.abs(u) * 0.34, 0.4 + Math.abs(u) * 0.34));
  if (open <= 0) return;
  const wave = Math.sin(t * 5.4 - u * 2.6) * smoothstep(0.7, 1, t),
    turn = u * 1.72 + 0.05 * wave,
    hub = s.at({ x: Math.sin(turn) * 25, y: -47 - Math.cos(turn) * 13 }),
    size = mix(0.7, 1, Math.min(1, open)) * (1 + 0.025 * wave),
    // The outer fans lie lower and reach sideways.
    long = (Math.abs(u) < 0.1 ? 53 : Math.abs(u) < 0.5 ? 54 : 57) * size,
    half = 0.86 * open,
    p = turned(hub, turn, s.u),
    at = (a: number, r: number): Pt => p(Math.sin(a) * r, -Math.cos(a) * r),
    n = 12,
    edge = (r: number) =>
      Array.from({ length: n + 1 }, (_, j) => at(mix(-half, half, j / n), r));
  // The feathers round its rim.
  const plumes = plain ? 7 : 11;
  for (let j = 0; j < plumes; j++) {
    const a = mix(-half, half, (j + 0.5) / plumes),
      c = at(a, long * 0.9),
      r = ((half * 2 * long) / plumes) * 0.72 * s.u;
    g.fillStyle(PINK.ink);
    disc(g, c.x, c.y, r + 1.4 * s.u);
    g.fillStyle(j % 2 ? PINK.lit : 0xffc2d6);
    disc(g, c.x, c.y, r);
  }
  solidShape(
    g,
    [...edge(long * 0.88), at(half, 9), at(-half, 9)],
    PINK.base,
    PINK.ink,
    1.3 * s.u,
  );
  // Pleats: every other one in shade.
  for (let j = 0; j < n; j++) {
    const a0 = mix(-half, half, j / n),
      a1 = mix(-half, half, (j + 1) / n);
    g.fillStyle(j % 2 ? PINK.lit : PINK.base, 0.9).fillPoints(
      [
        at(a0, long * 0.88),
        at(a1, long * 0.88),
        at(a1, long * 0.36),
        at(a0, long * 0.36),
      ],
      true,
    );
  }
  // The painted peony.
  if (!plain)
    for (const [a, d, r] of [
      [0, 0.62, 7],
      [-0.42, 0.66, 4.6],
      [0.42, 0.66, 4.6],
    ]) {
      const c = at(a * open, long * d);
      for (let j = 0; j < 5; j++) {
        const b = (j / 5) * TAU + a;
        g.fillStyle(PINK.deep);
        disc(
          g,
          c.x + Math.cos(b) * r * 0.55 * s.u,
          c.y + Math.sin(b) * r * 0.55 * s.u,
          r * 0.55 * s.u,
        );
      }
      g.fillStyle(0xffd24a);
      disc(g, c.x, c.y, r * 0.36 * s.u);
    }
  g.lineStyle(1.5 * s.u, RIB.ink);
  for (let j = 0; j <= 6; j++)
    g.strokePoints([
      at(mix(-half, half, j / 6), 0),
      at(mix(-half, half, j / 6), long * 0.42),
    ]);
  g.lineStyle(1.1 * s.u, 0xffd24a).strokePoints(edge(long * 0.38));
  solidShape(
    g,
    [at(-half, long * 0.36), at(-half, 0), at(half, 0), at(half, long * 0.36)]
      .slice(0, 0)
      .concat(at(-0.5, 5), at(0, 8), at(0.5, 5), at(Math.PI, 4)),
    RIB.base,
    RIB.ink,
    1.1 * s.u,
  );
}
function petals(g: G, s: Stage, t: number) {
  for (let i = 0; i < 9; i++) {
    const k = span(t, 0.7 + 0.5 * hash(i), 1.5 + 0.5 * hash(i));
    if (k <= 0 || k >= 1) continue;
    const way = i % 2 ? 1 : -1,
      p = turned(
        s.at({
          x: way * mix(46, 84, hash(i + 4)) + 8 * Math.sin(k * 6 + i),
          y: mix(-96 * hash(i + 2) - 10, -2, k),
        }),
        k * 5 + i,
        s.u,
      );
    g.fillStyle(PINK.lit, Math.min(1, k * 5, (1 - k) * 4)).fillPoints(
      [p(-3.4, 0), p(-1, -2.4), p(3.4, 0), p(-1, 2)],
      true,
    );
  }
}
export const FAN_DANCE: DrawnVictory = {
  length: LENGTH,
  still: 1.2,
  reach: { w: 190, h: 116, feet: 8 },
  draw(under, x, y, sc, t, _flat, plain = false) {
    const s = stageAt(x, y, sc),
      g = faded(under, 1 - smoothstep(1.6, LENGTH, t));
    contactShadow(g, s, { x: 0, y: 0, w: 90 }, 0.5 * span(t, 0.15, 0.6));
    // From the outside in, so the top one lies in front.
    for (const i of [0, 6, 1, 5, 2, 4, 3]) fan(g, s, i, t, plain);
    if (!plain) petals(g, s, t);
  },
};
