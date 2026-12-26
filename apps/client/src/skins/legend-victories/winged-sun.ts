import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import { easeOut, leave, mix, pop, span } from "../fx-timing";
import { faded } from "../signature/pens";
import {
  curveAt,
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  TAU,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";
import { drawSunCobra } from "./sun-cobra";

/**
 * Sun Dynasty's victory: a sun of gold rises behind the winner and the arms
 * of two falcon wings run out of its disc, half folded, their feathers of
 * inlaid gold falling open. Then the wings sweep wide, and the sun's two
 * cobras pour down and rear up on either side.
 *
 * Seconds: the sun is up by 0.4, the feathers open from it outward by 0.86;
 * the wings sweep from 0.86 to 1.12 and the cobras rear by 1.32, a gleam
 * running along the wings. From 1.8 the feathers close and the cobras pour
 * back up, the arms draw into the disc, and it shrinks to a spark.
 */
const LENGTH = 2.25;
/** When it all folds away again. */
const FOLDS = 1.8;
/** When the wings sweep wide, and how far they are out until then. */
const SWEEP = 0.86,
  FOLDED = 0.64;
const GOLD = { ink: 0x5e3208, base: 0xf2b632, lit: 0xffe998, shade: 0xc27a18 };
const LAPIS = { base: 0x2456b8, lit: 0x5f97ee };
const RED = { base: 0xd2452e, lit: 0xff8a5c };
const TEAL = { base: 0x1f9c94, lit: 0x74e0cf };

/** The wing's arm on the right, from the sun to its tip. */
const ARM: Pt[] = [
  { x: 10, y: -86 },
  { x: 48, y: -98 },
  { x: 85, y: -101 },
  { x: 115, y: -92 },
];
/** Its rows of feathers, the longest first: how many, how long, how wide,
 *  and the colours they take in turn. */
const ROWS = [
  { n: 16, long: 48, wide: 6.2, tones: [LAPIS, GOLD] },
  { n: 14, long: 33, wide: 6, tones: [GOLD, TEAL] },
  { n: 13, long: 19, wide: 5.6, tones: [RED, GOLD] },
];

function wing(g: G, s: Stage, way: number, t: number, plain: boolean) {
  const reach = easeOut(span(t, 0.26, 0.62)) * leave(t, 1.94, 2.12);
  if (reach <= 0.02) return;
  const sweep = pop(span(t, SWEEP, SWEEP + 0.26)) * leave(t, FOLDS, 2),
    open = mix(FOLDED, 1, sweep),
    beat = 0.03 * Math.sin((t - SWEEP) * 5) * span(t, 1.1, 1.3),
    // The arm runs out of the disc, and the feathers fall open along it.
    arm = Array.from({ length: 13 }, (_, i) => {
      const p = curveAt(ARM, (reach * i) / 12);
      return { x: way * p.x * open, y: p.y + beat * p.x };
    });
  for (const row of ROWS)
    for (let i = 0; i < row.n; i++) {
      const k = (i + 0.7) / row.n,
        // They open from the disc outward, and close from the tip in.
        drop =
          pop(span(t, 0.34 + 0.3 * k, 0.56 + 0.3 * k)) *
          leave(t, FOLDS + 0.1 * (1 - k), FOLDS + 0.1 * (1 - k) + 0.2);
      if (drop <= 0) continue;
      const root = curveAt(arm, 0.08 + 0.92 * k),
        // They hang straight by the disc and turn out toward the tip.
        a =
          way * mix(-0.06, 0.66, k ** 1.6) * mix(0.3, 1, sweep) +
          way * 0.9 * (1 - drop) +
          beat,
        l =
          row.long * mix(0.66, 1, Math.sin(Math.PI * mix(0.2, 0.8, k))) * drop,
        p = turned(s.at(root), -a, s.u),
        tone = row.tones[i % row.tones.length],
        w = row.wide / 2 + 0.7;
      solidShape(
        g,
        [
          p(-w * 0.7, 0),
          p(-w, l * 0.7),
          p(-w * 0.55, l * 0.93),
          p(0, l),
          p(w * 0.55, l * 0.93),
          p(w, l * 0.7),
          p(w * 0.7, 0),
        ],
        tone.base,
        GOLD.ink,
        1 * s.u,
      );
      if (plain) continue;
      g.fillStyle(tone.lit, 0.85).fillPoints(
        [
          p(-w * 0.6, 2),
          p(-w * 0.75, l * 0.7),
          p(-w * 0.3, l * 0.88),
          p(-w * 0.1, 2),
        ],
        true,
      );
      g.lineStyle(0.8 * s.u, GOLD.ink, 0.6).strokePoints([
        p(0, 1),
        p(0, l * 0.9),
      ]);
    }
  // The arm itself, ribbed gold.
  const at = arm.map(s.at),
    wide = (k: number) => mix(6, 3.4, k) * s.u;
  solidShape(g, limb(at, wide, 14), GOLD.base, GOLD.ink, 1.5 * s.u);
  g.lineStyle(1.5 * s.u, GOLD.lit).strokePoints(
    at.map((p) => ({ x: p.x, y: p.y - 2 * s.u })),
  );
  if (!plain)
    for (let i = 1; i < 12; i++) {
      const p = curveAt(at, i / 12);
      g.fillStyle(i % 2 ? LAPIS.base : RED.base);
      disc(g, p.x, p.y + 0.6 * s.u, 1.7 * s.u);
    }
  // A gleam runs out along it.
  const run = span(t, 1.12, 1.55);
  if (run > 0 && run < 1) {
    const p = curveAt(at, run);
    g.fillStyle(0xffffff, Math.sin(Math.PI * run) * 0.9);
    disc(g, p.x, p.y, 4 * s.u);
  }
}

function sun(g: G, s: Stage, t: number, plain: boolean) {
  const up = easeOut(span(t, 0, 0.4)),
    c = s.at({ x: 0, y: mix(-20, -91, up) }),
    left = leave(t, 2.06, LENGTH),
    size = mix(0.5, 1, up) * left,
    glow = 0.85 + 0.15 * Math.sin(t * 5);
  g.fillStyle(0xffd04a, 0.13 * up * glow * left);
  for (const r of plain ? [30] : [42, 34, 27])
    g.fillEllipse(c.x, c.y, r * 2 * s.u, Math.min(r, 24) * 2 * s.u, 30);
  if (left <= 0) return;
  const ball = (r: number, tone: number, dx = 0, dy = 0, a = 1) => {
    g.fillStyle(tone, a);
    disc(g, c.x + dx * size * s.u, c.y + dy * size * s.u, r * size * s.u);
  };
  ball(22, GOLD.ink);
  ball(20.4, GOLD.base);
  if (!plain)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      g.fillStyle(i % 2 ? LAPIS.base : TEAL.base);
      disc(
        g,
        c.x + Math.cos(a) * 17.4 * size * s.u,
        c.y + Math.sin(a) * 17.4 * size * s.u,
        1.9 * size * s.u,
      );
    }
  ball(14.6, GOLD.ink);
  ball(13.6, 0xe85a24);
  ball(11.6, 0xff8a2e, -1, -1);
  ball(7.6, 0xffc85a, -2.4, -2.6);
  ball(3.4, 0xfff6cf, -4, -4.4);
}

export const WINGED_SUN: DrawnVictory = {
  length: LENGTH,
  still: 1.5,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, flat = WORLD_ART.groundY, plain = false) {
    const s = stageAt(x, y, sc),
      g = faded(under, span(t, 0, 0.12));
    softPool(
      g,
      s,
      { x: 0, y: 0, w: 74, flat },
      0xffc23a,
      0.4 * span(t, 0.2, 0.6) * (1 - smoothstep(1.85, 2.2, t)),
      plain ? 4 : 8,
    );
    for (const way of [-1, 1]) wing(g, s, way, t, plain);
    for (const way of [-1, 1])
      drawSunCobra(g, s, way, t, [SWEEP + 0.04, FOLDS], plain);
    // Its last spark fades as it shrinks.
    sun(faded(g, Math.min(1, 3 * leave(t, 2.06, LENGTH))), s, t, plain);
  },
};
