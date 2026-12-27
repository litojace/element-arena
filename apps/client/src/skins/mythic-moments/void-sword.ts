import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, mix, pop, span } from "../fx-timing";
import { aboveFloor, belowTop, faded } from "../signature/pens";
import {
  cutStar,
  limb,
  solidShape,
  stageAt,
  type G,
  type Stage,
} from "../signature/shapes";
import { sword, swordAt } from "./greatsword";
import type { VoidTone } from "./void-tone";
import type { MythicScene } from "./scene";
import {
  heaved,
  placed,
  runes,
  standing,
  upright,
  type Uv,
} from "./void-stone";

const LENGTH = 2.6;
const DROP = 0.16,
  HIT = 0.42;
const SIZE = 1.74;
const TOP = -186;
/** The blades on one side, from the knight out. */
const BLADES = [
  { x: 40, y: -7, h: 111, w: 11, lean: 0.12 },
  { x: 72, y: -15, h: 98, w: 10.5, lean: 0.23 },
  { x: 102, y: -24, h: 80, w: 9.5, lean: 0.35 },
  { x: 128, y: -31, h: 62, w: 8.5, lean: 0.5 },
];

function blade(
  under: G,
  s: Stage,
  b: (typeof BLADES)[number],
  way: number,
  up: number,
  on: number,
  tone: VoidTone,
  plain: boolean,
) {
  if (up <= 0) return;
  const g = aboveFloor(under, s.at({ x: 0, y: b.y + 1 }).y),
    lean = way * b.lean,
    at = standing(
      s,
      {
        x: way * b.x + Math.sin(lean) * (up - 1) * b.h,
        y: b.y - Math.cos(lean) * (up - 1) * b.h,
      },
      lean,
    ),
    p = (l: Uv[]) => placed(at, l),
    { h, w } = b;
  g.lineStyle(6 * s.u, tone.rune, 0.3 * on).strokePoints(
    p([
      [-w, 0],
      [-w * 0.8, h * 0.78],
      [0, h],
      [w * 0.8, h * 0.78],
      [w, 0],
    ]),
  );
  solidShape(
    g,
    p([
      [-w, 0],
      [-w * 0.72, h * 0.45],
      [-w * 0.92, h * 0.76],
      [0, h],
      [w * 0.92, h * 0.76],
      [w * 0.72, h * 0.45],
      [w, 0],
    ]),
    tone.metal.base,
    tone.metal.ink,
    1.6 * s.u,
  );
  g.fillStyle(tone.metal.lit).fillPoints(
    p([
      [-w * 0.9, 0],
      [-w * 0.64, h * 0.45],
      [-w * 0.82, h * 0.76],
      [0, h * 0.97],
      [-w * 0.28, h * 0.74],
      [-w * 0.24, 0],
    ]),
    true,
  );
  g.fillStyle(tone.metal.shade).fillPoints(
    p([
      [w * 0.9, 0],
      [w * 0.64, h * 0.45],
      [w * 0.82, h * 0.76],
      [0, h * 0.97],
      [w * 0.28, h * 0.74],
      [w * 0.24, 0],
    ]),
    true,
  );
  g.lineStyle(3.4 * s.u, tone.metal.ink).strokePoints(
    p([
      [0, 4],
      [0, h * 0.8],
    ]),
  );
  if (on <= 0) return;
  g.lineStyle(2.2 * s.u, tone.rune, on).strokePoints(
    p([
      [0, 4],
      [0, mix(4, h * 0.8, on)],
    ]),
  );
  g.lineStyle(0.9 * s.u, tone.hot, on).strokePoints(
    p([
      [0, 4],
      [0, mix(4, h * 0.78, on)],
    ]),
  );
  if (!plain)
    runes(
      g,
      s,
      at,
      // Dashes beside its line of light, never on it: a bend or a bar across
      // a line is a letter (an arrow is Tiwaz).
      [0.26, 0.38, 0.5, 0.62].map((k, i) =>
        upright(i % 2 ? 3.8 : -3.8, h * k, 2.6),
      ),
      on,
      tone,
      0.7,
    );
}

/** The way through in the air, over the name's place. */
function rift(g: G, s: Stage, open: number, tone: VoidTone) {
  if (open <= 0.02) return;
  const c = s.at({ x: 0, y: TOP });
  for (const [color, w, h] of [
    [tone.metal.ink, 104, 16],
    [tone.rune, 98, 13],
    [tone.hot, 91, 10],
    [0x0b0813, 85, 8],
  ])
    g.fillStyle(color, Math.min(1, open * 1.6)).fillEllipse(
      c.x,
      c.y,
      w * open * s.u,
      h * open * s.u,
      32,
    );
}

/**
 * The Void Knights' victory: a throne of swords. A greatsword drops out of a
 * rift in the air behind the knight; the floor splits to both sides, lesser
 * blades shoot up along the crack, and their runes light outward. Its guard is
 * cut by the knight's crest. It stands past the wearer's own name (`plate`).
 *
 * Seconds: the rift is open by 0.16, the sword lands at 0.42, the last blades
 * are up by 1.02 and lit by 1.56; they sink from 1.76, the rest fades from 2.2.
 */
export const VOID_SWORD: MythicScene<VoidTone> = {
  length: LENGTH,
  still: 1.4,
  reach: { w: 330, h: 201, feet: 0.866 },
  plate: (t) => 1 - smoothstep(0, 0.14, t) + smoothstep(2.32, 2.58, t),
  draw(under, _front, x, y, sc, t, _flat, plain, tone) {
    const s = stageAt(x, y, sc),
      g = faded(under, 1 - smoothstep(2.2, LENGTH, t)),
      fall = easeIn(span(t, DROP, HIT)),
      lit = easeOut(span(t, HIT, 1.05)),
      split = easeOut(span(t, HIT, HIT + 0.3)),
      open =
        easeOut(span(t, 0.07, DROP)) * (1 - easeIn(span(t, HIT, HIT + 0.22)));
    rift(g, s, open, tone);
    // From the far ones in, so the nearer stand in front.
    for (let i = BLADES.length - 1; i >= 0; i--)
      for (const way of [-1, 1]) {
        const from = HIT + 0.06 + i * 0.1,
          b = BLADES[i],
          back = easeIn(span(t, 2.0 - i * 0.08, 2.45 - i * 0.08));
        blade(
          g,
          s,
          b,
          way,
          pop(span(t, from, from + 0.24)) * (1 - back),
          smoothstep(1.0 + i * 0.12, 1.2 + i * 0.12, t),
          tone,
          plain,
        );
        const k = pop(span(t, from - 0.05, from + 0.15)) * (1 - back);
        heaved(
          g,
          s,
          { x: way * (b.x - 9), y: b.y + 1, w: 17, h: 9, way: -1 },
          k,
          lit,
          tone,
        );
        heaved(
          g,
          s,
          { x: way * (b.x + 11), y: b.y + 1.5, w: 15, h: 7, way: 1 },
          k,
          lit,
          tone,
        );
      }
    if (fall > 0) {
      const shake =
          2 *
          Math.sin(t * 60) *
          (1 - span(t, HIT, HIT + 0.25)) *
          Math.min(1, split * 8),
        tip = { x: shake, y: mix(TOP, -4, fall) },
        own: Stage = {
          ...s,
          u: s.u * SIZE,
          at: (p) =>
            s.at({ x: tip.x + p.x * SIZE * 1.12, y: tip.y + p.y * SIZE }),
        },
        pen = belowTop(
          aboveFloor(g, s.at({ x: 0, y: -6 }).y),
          s.at({ x: 0, y: TOP }).y,
        );
      if (split < 1)
        for (const [u, wide] of [
          [-20, 3],
          [0, 6],
          [20, 3],
        ])
          pen.fillStyle(tone.hot, 0.7 * (1 - split)).fillPoints(
            limb(
              [
                { x: u, y: Math.max(TOP, tip.y - 90) },
                { x: u, y: (tip.y - 90 + TOP) / 2 },
                { x: u, y: TOP },
              ].map(s.at),
              (k) => wide * (1 - k) * s.u + 0.2,
              4,
            ),
            true,
          );
      sword(pen, own, swordAt(own, { x: 0, y: 0 }, 0), tone, lit, t, plain);
    }
    for (const way of [-1, 1])
      heaved(
        g,
        s,
        { x: way * 17, y: -3, w: 30, h: 13, way },
        pop(span(t, HIT, HIT + 0.18)),
        lit,
        tone,
      );
    const blow = Math.sin(Math.PI * span(t, 1.02, 1.5)),
      c = s.at({ x: 0, y: -4 - 67 * SIZE });
    cutStar(
      g,
      c.x,
      c.y,
      26 * blow * s.u,
      { ink: tone.rune, lit: 0xffffff, shade: tone.hot },
      blow,
    );
  },
};
