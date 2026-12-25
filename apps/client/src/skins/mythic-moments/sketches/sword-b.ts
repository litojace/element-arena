import { smoothstep } from "../../../animation/fade-curves";
import {
  easeIn,
  easeOut,
  hash,
  lerpColor,
  mix,
  pop,
  span,
} from "../../fx-timing";
import { aboveFloor, faded } from "../../signature/pens";
import {
  curveAt,
  cutStar,
  limb,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "../../signature/shapes";
import type { MythicScene } from "../scene";
import { sword, swordAt } from "../void-sword";
import type { VoidTone } from "../void-tone";
import { chunk, heaved, placed, standing, STONE, type Uv } from "./void-kit";

/**
 * Greatsword, direction B: the crescent cut. One stroke cuts the air open from
 * side to side in a crescent; the greatsword flies out of it and stands aslant
 * behind the knight, and the floor breaks up in teeth of black stone, running
 * outward. All of it under the name.
 */
const LENGTH = 2.5;
const CUT = 0.34,
  HIT = 0.62;
const SIZE = 2.2,
  TURN = -1.158;
/** Its tip in the stone. */
const TIP = { x: 62, y: -8 };
/** The crescent's middle line. */
const LINE: Pt[] = [
  { x: -164, y: -34 },
  { x: -128, y: -74 },
  { x: -68, y: -99 },
  { x: 0, y: -103 },
  { x: 68, y: -99 },
  { x: 128, y: -74 },
  { x: 164, y: -34 },
];
const TEETH = [
  { x: 62, y: -9, h: 40, w: 24, lean: 0.12 },
  { x: 90, y: -18, h: 52, w: 25, lean: 0.24 },
  { x: 116, y: -26, h: 38, w: 22, lean: 0.36 },
  { x: 138, y: -31, h: 25, w: 18, lean: 0.5 },
  { x: 155, y: -34, h: 15, w: 14, lean: 0.62 },
];

function crescent(g: G, s: Stage, t: number, tone: VoidTone, plain: boolean) {
  const cut = easeOut(span(t, 0.04, CUT)),
    left = 1 - smoothstep(1.9, 2.35, t),
    shut = mix(1, 0.55, span(t, 1.0, 2.2));
  if (cut <= 0 || left <= 0) return;
  // It opens behind the stroke's head, which goes from left to right.
  const n = 30,
    run = Array.from({ length: n + 1 }, (_, i) => {
      return curveAt(LINE, (i / n) * cut);
    }).map(s.at),
    pen = faded(g, left),
    layer = (wide: number, color: number) =>
      pen.fillStyle(color).fillPoints(
        limb(
          run,
          (k) =>
            wide *
            shut *
            Math.sin(Math.PI * Math.min(1, k * mix(0.75, 1, cut))) ** 0.8 *
            s.u,
          n,
        ),
        true,
      );
  layer(12, lerpColor(tone.rune, 0x0c0a16, 0.3));
  layer(10.4, tone.hot);
  layer(8.2, tone.rune);
  layer(6.2, lerpColor(tone.rune, 0x0c0a16, 0.8));
  if (!plain) layer(2.2, lerpColor(tone.rune, 0x0c0a16, 0.45));
  // The stroke's bright head.
  if (cut < 1) {
    const p = run[n];
    cutStar(
      pen,
      p.x,
      p.y,
      22 * s.u,
      { ink: tone.rune, lit: 0xffffff, shade: tone.hot },
      1,
    );
  }
}
/** A tooth of black stone, broken out of the floor. */
function tooth(
  under: G,
  s: Stage,
  b: (typeof TEETH)[number],
  way: number,
  up: number,
  on: number,
  tone: VoidTone,
  plain: boolean,
) {
  if (up <= 0) return;
  heaved(
    under,
    s,
    { x: way * (b.x + b.w * 0.4), y: b.y + 1, w: b.w, h: 6, way },
    up,
    0,
    tone,
  );
  const g = aboveFloor(under, s.at({ x: 0, y: b.y + 1 }).y),
    at = standing(
      s,
      { x: way * b.x, y: b.y + (1 - up) * (b.h + 4) },
      way * b.lean,
    ),
    p = (l: Uv[]) => placed(at, l),
    { h } = b,
    w = b.w / 2;
  solidShape(
    g,
    p([
      [-w, -3],
      [-w * 0.75, h * 0.55],
      [-w * 0.1, h],
      [w * 0.5, h * 0.62],
      [w, -3],
    ]),
    STONE.base,
    STONE.ink,
    1.5 * s.u,
  );
  g.fillStyle(STONE.lit).fillPoints(
    p([
      [-w * 0.9, -2],
      [-w * 0.66, h * 0.53],
      [-w * 0.1, h * 0.96],
      [-w * 0.2, h * 0.4],
      [-w * 0.35, -2],
    ]),
    true,
  );
  g.fillStyle(STONE.shade).fillPoints(
    p([
      [w * 0.88, -2],
      [w * 0.42, h * 0.6],
      [-w * 0.06, h * 0.94],
      [w * 0.2, h * 0.4],
      [w * 0.2, -2],
    ]),
    true,
  );
  if (on <= 0) return;
  const crack: Uv[] = [
    [-w * 0.1, -2],
    [w * 0.1, h * 0.26],
    [-w * 0.2, h * 0.42],
    [w * 0.05, h * 0.68],
  ];
  g.lineStyle(3.6 * s.u, tone.rune, 0.6 * on).strokePoints(p(crack));
  if (!plain) g.lineStyle(1.4 * s.u, tone.hot, on).strokePoints(p(crack));
}

export const SWORD_B: MythicScene<VoidTone> = {
  length: LENGTH,
  still: 1.3,
  reach: { w: 340, h: 140, feet: 0.83 },
  draw(under, _front, x, y, sc, t, _flat, plain, tone) {
    const s = stageAt(x, y, sc),
      g = faded(under, 1 - smoothstep(2.1, LENGTH, t)),
      fly = easeIn(span(t, 0.3, HIT)),
      lit = easeOut(span(t, HIT, 1.1)),
      back = easeIn(span(t, 1.95, LENGTH));
    crescent(g, s, t, tone, plain);
    if (fly > 0) {
      const hit = span(t, HIT, HIT + 0.25),
        k = SIZE * mix(0.25, 1, fly),
        tip = { x: mix(-60, TIP.x, fly), y: mix(-92, TIP.y, fly) },
        turn =
          TURN + 0.04 * Math.sin(t * 60) * (1 - hit) * Math.min(1, hit * 9),
        own: Stage = {
          ...s,
          u: s.u * k * 0.7,
          at: (p) => s.at({ x: tip.x + p.x * k, y: tip.y + p.y * k }),
        },
        pen = aboveFloor(
          faded(g, smoothstep(0, 0.25, fly)),
          s.at({ x: 0, y: -9 }).y,
        );
      const at = swordAt(own, { x: 0, y: 0 }, turn);
      sword(pen, own, (u, v) => at(u * 0.66, v), tone, lit, t, plain);
    }
    for (let i = TEETH.length - 1; i >= 0; i--)
      for (const way of [-1, 1]) {
        if (!i && way > 0) continue;
        const from = HIT + 0.02 + i * 0.07 + (way < 0 ? 0.1 : 0);
        tooth(
          g,
          s,
          TEETH[i],
          way,
          pop(span(t, from, from + 0.2)) * (1 - back),
          smoothstep(from + 0.25, from + 0.45, t),
          tone,
          plain,
        );
      }
    // The slabs its tip heaves up.
    for (const way of [-1, 1])
      heaved(
        g,
        s,
        { x: TIP.x + way * 15, y: TIP.y + 3, w: 26, h: 12, way },
        pop(span(t, HIT, HIT + 0.18)) * (1 - back),
        lit,
        tone,
      );
    // Splinters off the blow.
    for (let i = 0; i < (plain ? 4 : 9); i++) {
      const k = span(t, HIT, HIT + 0.6);
      if (k <= 0 || k >= 1) break;
      const way = hash(i) > 0.35 ? 1 : -1;
      chunk(
        g,
        s,
        {
          x: TIP.x + way * k * (18 + 46 * hash(i + 3)),
          y: Math.min(
            -6,
            -14 - 150 * k * (0.35 + 0.4 * hash(i + 1)) + 130 * k * k,
          ),
        },
        2.2 + 3 * hash(i + 7),
        k * 8 + i,
        i,
        1 - smoothstep(0.7, 1, k),
      );
    }
    const blow = Math.sin(Math.PI * span(t, HIT - 0.03, HIT + 0.26)),
      c = s.at({ x: TIP.x, y: -22 });
    cutStar(
      g,
      c.x,
      c.y,
      24 * blow * s.u,
      { ink: tone.rune, lit: 0xffffff, shade: tone.hot },
      blow,
    );
  },
};
