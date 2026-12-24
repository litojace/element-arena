import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, hash, lerpColor, mix, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  contactShadow,
  cutStar,
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { VoidTone } from "./tone";

/** Black steel, lit from the upper left. */
const STEEL = { ink: 0x07070d, base: 0x3a4159, lit: 0x8c97b8, shade: 0x1f2436 };
const STONE = { ink: 0x0e0d16, base: 0x4d4a61, lit: 0x7f7b99, shade: 0x2e2b3e };
/** How long the sword is, tip to pommel. */
const LONG = 104;

type Place = (u: number, v: number) => Pt;
/** A sword's own space: its tip at `tip`, `turn` from upright, `v` up it. */
const swordAt =
  (s: Stage, tip: Pt, turn: number): Place =>
  (u, v) =>
    s.at({
      x: tip.x + u * Math.cos(turn) + v * Math.sin(turn),
      y: tip.y + u * Math.sin(turn) - v * Math.cos(turn),
    });

/** The guard, by the knight's own crest: half of it, mirrored. */
function guard(kind: VoidTone["crest"]): [number, number][] {
  switch (kind) {
    case "flames":
      return [[0, 62], [10, 60], [17, 64], [23, 60], [29, 70], [21, 69], [24, 80], [15, 72], [12, 78], [8, 71], [0, 72]];
    case "fins":
      return [[0, 61], [12, 58], [25, 49], [21, 60], [29, 62], [20, 67], [23, 75], [11, 71], [0, 72]];
    case "bolts":
      return [[0, 61], [13, 63], [11, 57], [25, 62], [22, 56], [32, 66], [18, 68], [20, 74], [8, 71], [0, 72]];
    case "ice":
    case "crystals":
      return [[0, 60], [9, 57], [15, 62], [24, 54], [27, 66], [20, 68], [22, 78], [12, 71], [0, 73]];
    case "eclipse":
      return [[0, 61], [10, 57], [19, 58], [26, 65], [28, 76], [22, 68], [12, 66], [0, 72]];
    case "iron":
      return [[0, 58], [24, 58], [28, 62], [28, 70], [24, 74], [0, 74]];
    default:
      return [[0, 61], [9, 60], [20, 64], [31, 76], [24, 60], [14, 52], [6, 55]].map(([x, y]) => [x, y] as [number, number]).concat([[0, 72]]);
  }
}

/** The greatsword: a broad black blade, its runes lit `lit` of the way up. */
function sword(g: G, s: Stage, at: Place, tone: VoidTone, lit: number, t: number, plain: boolean) {
  const line = 1.7 * s.u,
    pts = (l: [number, number][]) => l.map(([u, v]) => at(u, v)),
    both = (l: [number, number][]) => pts([...l, ...[...l].reverse().map(([u, v]) => [-u, v] as [number, number])]);
  // A breath of its light, so black steel reads on a dark floor.
  g.lineStyle(7 * s.u, tone.rune, 0.32).strokePoints(both([[0, 0], [10, 14], [9, 58]]), true, true);
  // The blade.
  solidShape(g, both([[0, 0], [10, 14], [8, 30], [9, 62]]), STEEL.base, STEEL.ink, line);
  g.fillStyle(STEEL.lit).fillPoints(pts([[0, 2], [-9.4, 14], [-7.4, 30], [-8.4, 62], [-4, 62], [-3.4, 16]]), true);
  g.fillStyle(STEEL.shade).fillPoints(pts([[0, 2], [9.4, 14], [7.4, 30], [8.4, 62], [4, 62], [3.4, 16]]), true);
  // The fuller, a channel of light with the runes in it.
  const up = mix(12, 60, lit);
  g.fillStyle(STEEL.ink).fillPoints(pts([[0, 9], [-3, 15], [-3, 62], [3, 62], [3, 15]]), true);
  if (lit > 0.02) {
    g.fillStyle(tone.rune).fillPoints(pts([[0, 11], [-2, 15], [-2, up], [2, up], [2, 15]]), true);
    g.fillStyle(tone.hot).fillPoints(pts([[0, 14], [-0.8, 17], [-0.8, up - 1], [0.8, up - 1], [0.8, 17]]), true);
    if (!plain)
      for (const [i, v] of [21, 31, 41, 51].entries())
        if (up > v)
          for (const k of [-1, 1])
            g.lineStyle(1.5 * s.u, tone.hot, 0.95).strokePoints(
              pts([[k * 1.5, v], [k * 6, v + (i % 2 ? 4 : 0)], [k * 6, v + (i % 2 ? 0 : 5)]]),
            );
  }
  // Guard, grip, pommel.
  const half = guard(tone.crest);
  solidShape(g, both(half), STEEL.base, STEEL.ink, line);
  g.fillStyle(STEEL.lit, 0.9).fillPoints(
    pts(half.map(([u, v]) => [-u * 0.86, v * 0.4 + 67.6 * 0.6 - 0] as [number, number]).map(([u, v]) => [u, v + 1.5])),
    true,
  );
  g.lineStyle(1.1 * s.u, tone.rune, 0.9).strokePoints(both(half.slice(1, -1).map(([u, v]) => [u * 0.96, v] as [number, number])), true, true);
  solidShape(g, both([[2.8, 72], [2.4, 92]]), STEEL.shade, STEEL.ink, line);
  if (!plain)
    for (const v of [75, 80, 85, 90])
      g.lineStyle(1.3 * s.u, tone.rune, 0.85).strokePoints(pts([[-2.6, v - 1.4], [2.6, v + 1.4]]));
  solidShape(g, pts([[0, 90], [6, 97], [0, LONG], [-6, 97]]), tone.rune, STEEL.ink, line);
  g.fillStyle(tone.hot).fillPoints(pts([[0, 93], [-4, 97], [0, 101]]), true);
  // The stone in the guard.
  const c = at(0, 67);
  disc(g.fillStyle(STEEL.ink), c.x, c.y, 6.4 * s.u);
  disc(g.fillStyle(tone.rune), c.x, c.y, 5 * s.u);
  disc(g.fillStyle(tone.hot), c.x - 1.2 * s.u, c.y - 1.4 * s.u, (2.2 + 0.5 * Math.sin(t * 7)) * s.u);
}

/** The slab it stands in, broken by the blow, light in its cracks. */
function slab(g: G, s: Stage, x: number, k: number, tone: VoidTone, lit: number, plain: boolean) {
  const at = (u: number, y: number) => s.at({ x: x + u * k, y: y * k });
  contactShadow(g, s, { x, y: 2, w: 62 * k }, k);
  solidShape(g, [at(-31, 1), at(-27, -9), at(-13, -14), at(-3, -12), at(5, -15), at(20, -12), at(30, -5), at(31, 2), at(12, 5), at(-14, 5)], STONE.base, STONE.ink, 1.7 * s.u);
  g.fillStyle(STONE.lit).fillPoints([at(-26, -8), at(-13, -13), at(-3, -11), at(5, -14), at(20, -11), at(27, -6), at(8, -6), at(-12, -5)], true);
  g.fillStyle(STONE.shade).fillPoints([at(-31, 1), at(-22, -3), at(4, -2), at(31, 1), at(12, 5), at(-14, 5)], true);
  for (const crack of [[[-2, -9], [-10, -5], [-14, 1], [-20, 3]], [[2, -9], [8, -4], [16, -3], [21, 2]], [[0, -8], [-1, -1], [4, 4]]]) {
    const c = crack.map(([u, y]) => at(u, y));
    g.lineStyle(3 * s.u, STONE.ink).strokePoints(c);
    if (lit > 0) g.lineStyle(1.6 * s.u, tone.rune, lit).strokePoints(c);
  }
  // Rubble thrown up round it.
  for (const [i, u] of (plain ? [-36, 37] : [-38, -25, 28, 39]).entries()) {
    const r = 3.4 + 2.4 * hash(i + 3);
    solidShape(g, [at(u - r, 3), at(u - r * 0.5, 3 - r * 1.5), at(u + r * 0.7, 3 - r * 1.2), at(u + r, 3)], STONE.base, STONE.ink, 1.2 * s.u);
  }
}

const LENGTH = 1.9;
const HIT = 0.24;
/** A: one greatsword comes down at the shoulder and splits a slab. */
export const VOID_SWORD = {
  length: LENGTH,
  still: 0.95,
  draw(under: G, x: number, y: number, sc: number, t: number, flat: number, plain: boolean, tone: VoidTone) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(1.5, LENGTH, t),
      g = faded(under, a),
      X = 66,
      fall = easeIn(span(t, 0, HIT)),
      lit = easeOut(span(t, HIT, 0.75)),
      hit = span(t, HIT, HIT + 0.12);
    softPool(under, s, { x: X, y: 1, w: 120, flat }, tone.rune, 0.6 * lit * a, plain ? 4 : 9);
    if (hit > 0) slab(g, s, X, mix(0.8, 1, easeOut(hit)), tone, lit, plain);
    const shake = hit > 0 ? 1.8 * Math.sin(t * 60) * (1 - span(t, HIT, 0.5)) : 0,
      tip = { x: X + shake, y: -4 - (1 - fall) * 30 },
      pen = faded(aboveFloor(g, s.at({ x: 0, y: -7 }).y), smoothstep(0, 0.7, fall));
    sword(pen, s, swordAt(s, tip, 0.06), tone, lit, t, plain);
    // The blow.
    const blow = Math.sin(Math.PI * span(t, HIT - 0.04, HIT + 0.24)),
      p = s.at({ x: X, y: -8 });
    cutStar(under, p.x, p.y, 34 * blow * s.u, { ink: tone.rune, lit: 0xffffff, shade: tone.hot }, blow);
  },
};

/** B: two swords drop one after the other, one at each side of the knight,
 *  and the slabs they split light toward each other. */
export const SWORD_PAIR = {
  length: LENGTH,
  still: 0.95,
  draw(under: G, x: number, y: number, sc: number, t: number, flat: number, plain: boolean, tone: VoidTone) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(1.5, LENGTH, t),
      g = faded(under, a),
      K = 0.86;
    softPool(under, s, { x: 0, y: 1, w: 230, flat }, tone.rune, 0.5 * easeOut(span(t, 0.4, 0.85)) * a, plain ? 4 : 9);
    for (const way of [1, -1] as const) {
      const from = way > 0 ? 0 : 0.16,
        fall = easeIn(span(t, from, from + 0.22)),
        hit = span(t, from + 0.22, from + 0.34),
        lit = easeOut(span(t, from + 0.24, from + 0.7)),
        turn = way * 0.2,
        X = way * 58;
      if (hit > 0) slab(g, s, X, 0.8 * mix(0.8, 1, easeOut(hit)), tone, lit, plain);
      if (fall <= 0) continue;
      const near: Stage = { ...s, at: (p: Pt) => s.at({ x: X + (p.x - X) * K, y: p.y * K }) },
        back = (1 - fall) * 34;
      sword(faded(aboveFloor(g, s.at({ x: 0, y: -6 }).y), smoothstep(0, 0.7, fall)), near, swordAt(near, { x: X + Math.sin(turn) * back, y: -4 - Math.cos(turn) * back }, turn), tone, lit, t, plain);
      const blow = Math.sin(Math.PI * span(t, from + 0.18, from + 0.44)),
        p = s.at({ x: X, y: -7 });
      cutStar(under, p.x, p.y, 28 * blow * s.u, { ink: tone.rune, lit: 0xffffff, shade: tone.hot }, blow);
    }
  },
};
void lerpColor; void limb;
