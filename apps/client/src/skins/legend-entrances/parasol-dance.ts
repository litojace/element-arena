import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, leave, life, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { faded } from "../signature/pens";
import {
  contactShadow,
  softPool,
  stageAt,
  turned,
  type G,
  type Stage,
} from "../signature/shapes";
import { drawParasol, INDIGO, VERMILION, type Held } from "./paper-parasol";

/**
 * Wa no Kokoro's entrance: a parasol dance. Two paper parasols are tossed up
 * from behind the fighter, snap open and drop on their rims, roll past each
 * other from side to side and spin, and cherry petals fly off them. Then they
 * snap shut and are gone.
 *
 * Seconds: tossed from 0, open at 0.34, on the floor by 0.52; they change
 * sides 0.66 to 1.16, spin, shut at 1.86, and the last petals are down by 2.4.
 */
const LENGTH = 2.4;
const OPENS = 0.24;
const LANDS = 0.52;
const ROLLS = [0.66, 1.16] as const;
const SHUTS = 1.86;
/** How far to each side they stand, and how high their middles are. */
const OUT = 89,
  HIGH = 46;
const SAKURA = { ink: 0x9a3460, base: 0xffb7ce, lit: 0xffe3ec };

/** When they are out of sight. */
const GONE = 2.18;
/** Where parasol `way` (-1 the one that starts at the left) is at `t`. */
function held(t: number, way: number): Held {
  const tossed = easeOut(span(t, 0, 0.3)),
    drop = span(t, 0.3, LANDS) ** 2,
    bounce = 7 * Math.sin(Math.PI * span(t, LANDS, 0.66)),
    k = span(t, ...ROLLS),
    over = k * k * (3 - 2 * k),
    x = way * OUT * Math.cos(Math.PI * over),
    // The red one passes nearer to us, the blue one farther off.
    depth = Math.sin(Math.PI * over) * (way < 0 ? 0.03 : -0.14),
    shut = span(t, SHUTS, SHUTS + 0.16),
    leaves = easeOut(span(t, SHUTS + 0.04, 2.2)),
    open = Math.min(pop(span(t, OPENS, OPENS + 0.16)), 1 - shut),
    air = mix(-24, -64, tossed) + mix(0, 64 - HIGH, drop) - bounce;
  return {
    at: {
      x: t < ROLLS[0] ? way * mix(16, OUT, tossed) : x,
      y: air + (depth < 0 ? depth * 70 : 0) + 34 * leaves * leaves,
    },
    size:
      (0.55 + 0.45 * tossed) *
      (1 + depth) *
      (1 - 0.45 * leaves) *
      leave(t, SHUTS + 0.1, GONE),
    lean:
      -Math.PI / 2 +
      way * mix(-2.4, 0.3, easeOut(span(t, 0, 0.36))) +
      way * 0.9 * leaves,
    facing: 0.93 * smoothstep(0.2, 0.44, t) * (1 - smoothstep(0, 1, shut)),
    open: Math.max(0, Math.min(1, open)),
    // Rolling, it turns as far as the floor passes under its rim.
    spin: (x - way * OUT) / HIGH + 5.2 * t * -way + 3 * span(t, 1.16, 1.86),
  };
}

/** Petals thrown off the turning rims: they sail out and rock down. */
function petals(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 10 : 30;
  for (let i = 0; i < n; i++) {
    const from = mix(OPENS + 0.1, SHUTS, (i + 0.4 * hash(i)) / n),
      k = span(t, from, from + 0.62 + 0.2 * hash(i + 3));
    if (k <= 0 || k >= 1) continue;
    const src = held(from, i % 2 ? 1 : -1),
      a = hash(i + 9) * Math.PI * 1.1 + Math.PI * 0.95,
      r = 44 * src.size,
      far = easeOut(k) * (24 + 20 * hash(i + 5)),
      x = src.at.x + Math.cos(a) * (r + far) + 5 * Math.sin(k * 9 + i),
      y = src.at.y + Math.sin(a) * (r + far * 0.7) + 58 * k * k,
      size = mix(4.4, 6.6, hash(i + 7)) * Math.min(1, k * 7),
      p = turned(
        s.at({
          x: Math.max(-136, Math.min(136, x)),
          y: Math.max(-106, Math.min(10, y)),
        }),
        i + k * 5 * (i % 2 ? 1 : -1),
        s.u * size,
      ),
      tilt = 0.45 + 0.55 * Math.abs(Math.cos(k * 8 + i)),
      pen = faded(g, 1 - smoothstep(0.72, 1, k)),
      leaf = [
        p(0, 1.1),
        p(-0.72 * tilt, 0.3),
        p(-0.6 * tilt, -0.62),
        p(-0.2 * tilt, -1),
        p(0, -0.7),
        p(0.2 * tilt, -1),
        p(0.6 * tilt, -0.62),
        p(0.72 * tilt, 0.3),
      ];
    pen.lineStyle(1.8 * s.u, SAKURA.ink).strokePoints(leaf, true, true);
    pen.fillStyle(i % 3 ? SAKURA.base : SAKURA.lit).fillPoints(leaf, true);
  }
}

export const PARASOL_DANCE: DrawnEntrance = {
  length: LENGTH,
  still: 1.4,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, _front, flat = 0.42, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      pair = [
        // The one farther off is drawn first.
        { at: held(t, 1), paper: INDIGO },
        { at: held(t, -1), paper: VERMILION },
      ],
      seen = t < GONE;
    softPool(
      under,
      s,
      { x: 0, y: 1, w: 230, flat },
      0xffb3cb,
      0.42 * life(t, 0.3, 0.6, 1.8, 2.3),
      plain ? 5 : 10,
    );
    for (const { at } of pair)
      contactShadow(
        under,
        s,
        { x: at.at.x, y: 1 + Math.min(0, at.size - 1) * 40, w: 58 * at.size },
        0.85 *
          smoothstep(0.3, LANDS, t) *
          (1 - smoothstep(SHUTS, SHUTS + 0.2, t)),
      );
    if (seen)
      for (const { at, paper } of pair) drawParasol(under, s, at, paper, plain);
    petals(under, s, t, plain);
  },
};
