import { mix } from "../fx-timing";
import {
  floorShade,
  flatRing,
  glint,
  HALVES,
  layerAt,
  line,
  nearness,
  passerSize,
  passing,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type Pt,
} from "./aura-kit";
import { bar } from "./critter";
import { plumpStar } from "./plump-star";
import { bead, corners } from "./round";
import { still, stillThing } from "./still-part";
import { turning } from "./turning-part";

/**
 * Astral (Legendary, level 45): the fighter stands in an armillary sphere, the
 * old star-gazers' brass model of the sky. Two tilted hoops cross round them,
 * a star riding each, over a dial that turns.
 */
const BRASS = {
  ink: 0x5b3411,
  dark: 0xa8691f,
  base: 0xe9ab3d,
  lit: 0xffe8a0,
};
const SKY = { ink: 0x1b1f4a, base: 0x2f3b86, dot: 0xcfe0ff };
const STAR = { ink: 0x7a4a12, base: 0xffe27a, shade: 0xffbe42, lit: 0xfffbe6 };
/** The dial on the floor. */
const DIAL = { r: 60, in: 45 };
const HOOP = { r: 55, half: 1.9 };

/** How high hoop `i` is at angle `a`: low in front, where the two cross, and
 *  high to one side. */
const heightAt = (s: AuraStage, i: number, a: number) =>
  mix(13.5, 5 + 3 * passerSize(s), (nearness(a) + 1) / 2) +
  (i ? -1 : 1) * 10 * Math.cos(a);

const dial = still((g, s) => {
  floorShade(s, DIAL.r, 0.36);
  const n = corners(g, 24);
  flatRing(g, s, [DIAL.r - 1, DIAL.r + 1.4], 0, BRASS.ink, { n });
  flatRing(g, s, [DIAL.in, DIAL.r - 3.4], 1, SKY.base, { n });
  flatRing(g, s, [DIAL.r - 3.8, DIAL.r], 1.2, BRASS.base, { n });
  flatRing(g, s, [DIAL.in - 2.6, DIAL.in + 0.6], 1.2, BRASS.base, { n });
  flatRing(g, s, [DIAL.in - 3.8, DIAL.in - 2.4], 0.4, BRASS.ink, { n });
});
/** The marks on it, that turn: a long one every third. */
const MARKS = 18;
const marks = turning([
  {
    h: 1.2,
    color: BRASS.lit,
    bands: Array.from({ length: MARKS }, (_, i) => {
      const a = (i / MARKS) * TAU,
        [from, to, w] = i % 3 ? [52.6, 56.2, 0.013] : [47, 56.2, 0.02],
        at = (r: number, by: number): Pt => ({
          x: Math.cos(a + by) * r,
          y: Math.sin(a + by) * r,
        });
      return [
        [at(from, -w), at(to, -w)],
        [at(from, w), at(to, w)],
      ] as const;
    }),
  },
]);

/** Half of hoop `i`: its inner face behind the fighter, its outer in front. */
const HOOPS = [0, 1].map((i) =>
  HALVES.map(({ near, from, to, ink }) =>
    still((g, s) => {
      const edge = (by: number, [b, c]: readonly number[], n = 14) =>
        line(
          (a) => spot(s, a, HOOP.r, heightAt(s, i, a) + by),
          b,
          c,
          corners(g, n),
        );
      const { half } = HOOP,
        way = [from, to] as const;
      strip(g, edge(half + 1.2, ink), edge(-half - 1.2, ink), BRASS.ink);
      strip(
        g,
        edge(half, way),
        edge(-half, way),
        near ? BRASS.base : BRASS.dark,
      );
      strip(
        g,
        edge(half, way),
        edge(half * 0.2, way),
        near ? BRASS.lit : BRASS.base,
      );
    }),
  ),
);
/** What carries the hoops: a post at each side, up to the higher one. */
const posts = still((g, s) => {
  for (const [i, a] of [0, Math.PI].entries()) {
    const foot = spot(s, a, HOOP.r, 1),
      top = spot(s, a, HOOP.r, heightAt(s, i, a) + 1);
    bead(g, foot, 4.6, BRASS.ink, { high: 3 });
    bead(g, foot, 3.4, BRASS.base, { high: 2 });
    bar(g, foot, top, [2.2, 2.2], BRASS.ink);
    bar(g, foot, top, [1.1, 1.1], BRASS.base);
    bead(g, top, 4, BRASS.ink, { few: 8 });
    bead(g, top, 2.8, BRASS.lit, { few: 8 });
  }
});

const star = stillThing((g, p) => plumpStar(g, p, 9.4, STAR));

export function drawAstral(s: AuraStage) {
  const turn = turnAt(s);
  dial(s.back, s);
  marks(s.back, s, turn);
  posts(s.back, s);
  for (const halves of HOOPS)
    for (const [n, half] of halves.entries())
      half(HALVES[n].near ? s.front : s.back, s);
  for (const i of [0, 1]) {
    const a = (i ? -1 : 1) * turn + 0.8 + i * 2.2,
      p = spot(s, a, HOOP.r, heightAt(s, i, a) + 0.4 * swing(s, 2400, i / 2)),
      g = layerAt(s, a);
    star(g, s, p);
    if (s.lavish && !s.reduced)
      glint(
        g,
        { x: p.x + 4, y: p.y - 5 },
        9,
        passing(s.t / 4600 + i / 2, 0.14),
      );
  }
}
