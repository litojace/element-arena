import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, lerpColor, mix, pop, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  contactShadow,
  cutStar,
  limb,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { MythicScene } from "./scene";
import type { VoidTone } from "./void-tone";

const STONE = { ink: 0x0b0a12, base: 0x3f3d54, lit: 0x7b7897, shade: 0x25233a };
const LENGTH = 1.7;

/** The light on the other side, brightest behind the knight, swirling in. */
function beyond(
  g: G,
  s: Stage,
  mid: Pt,
  w: number,
  h: number,
  tone: VoidTone,
  t: number,
  a: number,
  plain: boolean,
) {
  const c = s.at(mid),
    deep = lerpColor(tone.rune, 0x08060f, 0.82),
    oval = (k: number, color: number, al = 1) =>
      g
        .fillStyle(color, al * a)
        .fillEllipse(c.x, c.y, w * 2 * k * s.u, h * 2 * k * s.u, 36);
  oval(1, deep);
  for (const [k, m] of plain
    ? [
        [0.8, 0.5],
        [0.5, 0.1],
      ]
    : [
        [0.88, 0.66],
        [0.74, 0.46],
        [0.6, 0.26],
        [0.46, 0.08],
      ])
    oval(k, lerpColor(tone.rune, 0x08060f, m));
  oval(0.3, lerpColor(tone.rune, tone.hot, 0.6));
  const arms = plain ? 3 : 6;
  for (let i = 0; i < arms; i++) {
    const line = Array.from({ length: 6 }, (_, j) => {
      const q = j / 5,
        an = (i / arms) * TAU + q * 2.1 - t * 2.6,
        r = mix(0.95, 0.24, q);
      return {
        x: c.x + Math.cos(an) * w * r * s.u,
        y: c.y + Math.sin(an) * h * r * s.u,
      };
    });
    g.fillStyle(tone.hot, 0.75 * a).fillPoints(
      limb(
        line,
        (k) => 2.6 * Math.sin(Math.PI * Math.min(1, k + 0.08)) * s.u,
        9,
      ),
      true,
    );
  }
}

/** It stands a step behind the knight, so their own ring stays seen, and is
 *  this much of its drawn size, with air under the bar. */
const BACK = -9,
  SIZE = 0.86;

/**
 * The Void Knights' entrance: a gate of black stone rises behind the knight,
 * its runes light, and it opens on the light of the other side; it shuts and
 * goes down again.
 *
 * Seconds: up by 0.3, open 0.28 to 1.28, down by 1.7.
 */
export const VOID_GATE: MythicScene<VoidTone> = {
  length: LENGTH,
  still: 0.8,
  reach: { w: 140, h: 124, feet: 0.76 },
  draw(under, _front, x, y, sc, t, flat, plain, tone) {
    const floor = stageAt(x, y, sc),
      s: Stage = {
        ...floor,
        u: floor.u * SIZE,
        at: (p) => floor.at({ x: p.x * SIZE, y: p.y * SIZE + BACK }),
      },
      up = easeOut(span(t, 0, 0.3)) * (1 - easeIn(span(t, 1.28, LENGTH))),
      a = smoothstep(0, 0.1, t) * (1 - smoothstep(1.4, LENGTH, t)),
      g = faded(under, a),
      open = pop(span(t, 0.28, 0.55)) * (1 - easeIn(span(t, 1.05, 1.28))),
      lit = span(t, 0.12, 0.42),
      down = (1 - up) * 122,
      at = (u: number, v: number): Pt => s.at({ x: u, y: -v + down }),
      pen = aboveFloor(g, s.at({ x: 0, y: 2 }).y),
      line = 1.8 * s.u;
    // Its light on the floor keeps to its own foot: no zone to run from.
    softPool(
      under,
      s,
      { x: 0, y: 3, w: 112 * open, flat: flat * 0.7 },
      tone.rune,
      0.34 * open * a,
      plain ? 3 : 6,
    );
    if (open > 0.03)
      beyond(
        aboveFloor(g, s.at({ x: 0, y: 0 }).y),
        s,
        { x: 0, y: -46 + down },
        47 * Math.min(1, open),
        50 * open,
        tone,
        t,
        1,
        plain,
      );
    for (const w of [-1, 1] as const) {
      contactShadow(g, s, { x: w * 58, y: 2, w: 30 * up }, up);
      const p = (l: number[][]) => l.map(([u, v]) => at(w * u, v));
      // The pillar, its horn, and the half of the arch it carries.
      solidShape(
        pen,
        p([
          [46, 0],
          [48, 60],
          [40, 78],
          [22, 90],
          [0, 95],
          [0, 107],
          [26, 103],
          [44, 96],
          [58, 106],
          [76, 111],
          [68, 98],
          [70, 74],
          [66, 60],
          [70, 0],
        ]),
        STONE.base,
        STONE.ink,
        line,
      );
      pen.fillStyle(w < 0 ? STONE.lit : STONE.shade).fillPoints(
        p(
          w < 0
            ? [
                [69, 1],
                [65, 60],
                [69, 74],
                [67, 97],
                [75, 110],
                [60, 102],
                [60, 60],
                [62, 1],
              ]
            : [
                [69, 1],
                [65, 60],
                [69, 74],
                [67, 97],
                [75, 110],
                [58, 88],
                [56, 60],
                [58, 1],
              ],
        ),
        true,
      );
      pen.fillStyle(STONE.lit).fillPoints(
        p([
          [0, 106],
          [26, 102],
          [44, 95],
          [44, 91],
          [25, 98],
          [0, 102],
        ]),
        true,
      );
      solidShape(
        pen,
        p([
          [42, 0],
          [43, 10],
          [73, 10],
          [75, 0],
        ]),
        STONE.base,
        STONE.ink,
        line,
      );
      if (!plain)
        for (const v of [27, 45, 62])
          pen.lineStyle(1.1 * s.u, STONE.ink, 0.8).strokePoints(
            p([
              [47, v],
              [67, v],
            ]),
          );
      // Runes climb it.
      for (const [i, r] of [
        [
          [54, 14],
          [60, 18],
          [54, 23],
        ],
        [
          [60, 31],
          [54, 35],
          [60, 40],
        ],
        [
          [54, 49],
          [60, 53],
          [54, 57],
        ],
        [
          [47, 80],
          [52, 85],
          [56, 80],
        ],
        [
          [26, 95],
          [32, 98],
          [36, 93],
        ],
      ].entries()) {
        const on = smoothstep(i * 0.17, i * 0.17 + 0.3, lit);
        if (on <= 0) continue;
        pen.lineStyle(4 * s.u, tone.rune, 0.6 * on).strokePoints(p(r));
        pen.lineStyle(1.7 * s.u, tone.hot, on).strokePoints(p(r));
      }
      // Its edge of light round the way through.
      pen.lineStyle(2.4 * s.u, tone.rune, Math.min(1, open)).strokePoints(
        p([
          [45.5, 1],
          [47, 60],
          [39, 77],
          [21, 88.6],
          [0, 93.6],
        ]),
      );
    }
    // The keystone.
    const c = at(0, 101);
    solidShape(
      pen,
      [at(-9, 101), at(0, 112), at(9, 101), at(0, 90)],
      tone.rune,
      STONE.ink,
      line,
    );
    pen
      .fillStyle(tone.hot)
      .fillPoints([at(-6, 101), at(0, 109), at(0, 101)], true);
    const wink = Math.sin(Math.PI * span(t, 0.36, 0.72));
    cutStar(
      g,
      c.x,
      c.y,
      15 * wink * s.u,
      { ink: tone.rune, lit: 0xffffff, shade: tone.hot },
      wink,
    );
  },
};
