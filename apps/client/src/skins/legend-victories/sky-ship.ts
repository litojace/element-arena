import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, life, mix, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  billow,
  disc,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";
import {
  drawPennants,
  drawSails,
  full,
  WIND,
  WOOD,
  type Place,
} from "./ship-sails";

/**
 * Sky Pirates' victory: their ship surfaces out of a bank of cloud behind
 * the captain and drops its sails, slack. Then the wind comes: the two square
 * sails snap full, a jib and a spanker run out fore and aft, and the ship
 * lifts its bow and surges on, throwing cloud aside.
 *
 * Seconds: cloud from 0, the hull up by 0.5, sails down by 0.82; the wind at
 * 0.92, all sail full by 1.2; it sinks back into the cloud from 1.8, and the
 * cloud goes with it.
 *
 * The bank bends round the winner's own ring, behind it and at its sides, so
 * the ring and the Aura on it stay seen (owner, 22 Dec 2026), and the hull
 * floats behind that, clear of the feet.
 */
const LENGTH = 2.35;
const TRIM = { ink: 0x6a3606, base: 0xffc53a, lit: 0xfff0a8 };
const CLOUD = { ink: 0x7f93bd, base: 0xf4f8ff, shade: 0xc3d2ef };
const LAMP = 0xffd76a;
/** Shade on a cloud: blue, never black. */
const SHADOW = 0x4a5f96;

/** The ship's size, and how far behind the feet its keel floats. */
const SIZE = 0.81,
  BACK = -26;
/** Where the bank swallows it. */
const WATERLINE = BACK + 5;
/** How far under the cloud the ship waits. */
const DEEP = 104;
const shipUp = (t: number) =>
  easeOut(span(t, 0.05, 0.5)) * (1 - smoothstep(1.76, 2.16, t));
/** Its hull from the side, bow to the right: stern castle, waist, bow. */
function hull(g: G, s: Stage, at: Place, plain: boolean) {
  const rail: Pt[] = [
      at(-116, -64),
      at(-80, -61),
      at(-74, -42),
      at(0, -35),
      at(70, -42),
      at(110, -58),
    ],
    keel: Pt[] = [
      at(96, -26),
      at(66, -8),
      at(0, -2),
      at(-76, -6),
      at(-103, -24),
    ];
  // The bowsprit, under the figurehead's gold.
  solidShape(
    g,
    [at(98, -54), at(148, -78), at(149, -75), at(102, -47)],
    WOOD.base,
    WOOD.ink,
    1.3 * s.u,
  );
  solidShape(g, [...rail, ...keel], WOOD.base, WOOD.ink, 2 * s.u);
  const band = (a: number, b: number) => [
    ...Array.from({ length: 9 }, (_, i) => between(rail, keel, i / 8, a)),
    ...Array.from({ length: 9 }, (_, i) => between(rail, keel, 1 - i / 8, b)),
  ];
  g.fillStyle(WOOD.lit).fillPoints(band(0.06, 0.3), true);
  g.fillStyle(WOOD.shade).fillPoints(band(0.66, 1), true);
  solidShape(g, band(0.32, 0.44), TRIM.base, TRIM.ink, 0.8 * s.u);
  if (!plain)
    for (const k of [0.18, 0.56, 0.76])
      g.lineStyle(0.9 * s.u, WOOD.ink, 0.65).strokePoints(
        Array.from({ length: 9 }, (_, i) => between(rail, keel, i / 8, k)),
      );
  // Round ports with a lamp behind each.
  for (const k of [0.1, 0.24, 0.76, 0.9]) {
    const p = between(rail, keel, k, 0.62);
    disc(g.fillStyle(TRIM.ink), p.x, p.y, 5 * s.u);
    disc(g.fillStyle(TRIM.base), p.x, p.y, 4.2 * s.u);
    disc(g.fillStyle(0x3a2010), p.x, p.y, 3 * s.u);
    disc(g.fillStyle(LAMP), p.x, p.y + 0.4 * s.u, 2.2 * s.u);
  }
  // The stern lantern on its post.
  solidShape(
    g,
    [at(-111, -63), at(-111, -74), at(-109, -74), at(-109, -63)],
    WOOD.shade,
    WOOD.ink,
    0.8 * s.u,
  );
  solidShape(
    g,
    [at(-115, -74), at(-114, -84), at(-110, -88), at(-106, -84), at(-105, -74)],
    LAMP,
    TRIM.ink,
    1.3 * s.u,
  );
  g.fillStyle(0xffffff, 0.8).fillPoints(
    [at(-112.5, -76), at(-112, -83), at(-110, -84.5), at(-110, -76)],
    true,
  );
}
/** A point of the hull: `k` along it, `v` of the way from rail to keel. */
function between(rail: Pt[], keel: Pt[], k: number, v: number): Pt {
  const a = lineAt(rail, k),
    b = lineAt([...keel].reverse(), k);
  return { x: mix(a.x, b.x, v), y: mix(a.y, b.y, v) };
}
function lineAt(line: Pt[], k: number): Pt {
  const f = Math.min(line.length - 1.0001, k * (line.length - 1)),
    i = Math.floor(f);
  return {
    x: mix(line[i].x, line[i + 1].x, f - i),
    y: mix(line[i].y, line[i + 1].y, f - i),
  };
}

/** The bank, puff by puff: a horseshoe open to the front, `[x, y, w, h]`. */
const FAR = [
  [-62, -30, 24, 12],
  [-36, -34, 26, 12],
  [0, -36, 28, 11],
  [36, -34, 26, 12],
  [62, -30, 24, 12],
  [-86, -24, 21, 8.5],
  [87, -24, 21, 8.5],
];
const NEAR = [
  [0, -26, 25, 7.5],
  [-30, -26, 24, 8.5],
  [31, -26, 24, 8.5],
  [-62, -21, 24, 9],
  [63, -21, 24, 9],
  [-92, -21, 24, 9],
  [93, -21, 24, 9],
];
/** Puffs as one mass: an edge round all of them, then their bodies, each
 *  round at the top and in its own shade below. */
function bank(g: G, s: Stage, puffs: number[][], t: number, far: boolean) {
  const grown = easeOut(span(t, 0, 0.35)),
    round = (k: number, i: number, dy = 0) => {
      const [x, y, w, h] = puffs[i];
      return billow(w * k * grown, h * k * grown, i + (far ? 9 : 2), {
        roll: t * 0.9 + i,
        n: 40,
      }).map((p) => s.at({ x: x + p.x, y: y + dy + p.y }));
    };
  for (const i of puffs.keys())
    g.lineStyle(2.4 * s.u, CLOUD.ink).strokePoints(round(1, i), true, true);
  for (const i of puffs.keys())
    g.fillStyle(CLOUD.shade).fillPoints(round(1, i), true);
  if (far) return;
  for (const [i, [, , , h]] of puffs.entries())
    g.fillStyle(CLOUD.base).fillPoints(round(0.86, i, -h * 0.13), true);
}

/** Cloud thrown up at the bow and torn off at the stern as it surges. */
function wake(g: G, s: Stage, t: number) {
  for (let i = 0; i < 10; i++) {
    const from = WIND + 0.02 + 0.06 * i,
      k = span(t, from, from + 0.46);
    if (k <= 0 || k >= 1) continue;
    const bow = i % 2 === 0,
      out = easeOut(k),
      c = bow
        ? { x: 104 + 27 * out, y: -46 - 48 * Math.sin(Math.PI * 0.8 * k) }
        : { x: -96 - 34 * out, y: -36 - 40 * k },
      r = mix(4, 10, out) * mix(0.8, 1.1, hash(i)),
      puff = (grow: number, dy: number) =>
        billow(r * grow, r * 0.8 * grow, i, { roll: t * 2 + i, n: 22 }).map(
          (p) => s.at({ x: c.x + p.x, y: c.y + p.y + dy }),
        ),
      pen = faded(g, Math.min(1, (1 - k) * 2.2));
    pen.fillStyle(CLOUD.ink).fillPoints(puff(1.14, 0), true);
    pen.fillStyle(CLOUD.shade).fillPoints(puff(1, 0), true);
    pen.fillStyle(CLOUD.base).fillPoints(puff(0.8, -r * 0.14), true);
  }
}

export const SKY_SHIP: DrawnVictory = {
  length: LENGTH,
  still: 1.4,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, flat = 0.42, plain = false) {
    const s = stageAt(x, y, sc),
      // The cloud alone thins, once the ship is down in it.
      g = faded(
        under,
        smoothstep(0, 0.16, t) * (1 - smoothstep(2.12, LENGTH, t)),
      ),
      up = shipUp(t),
      ship: Stage = {
        ...s,
        u: s.u * SIZE,
        at: (p) => s.at({ x: p.x * SIZE, y: p.y * SIZE + BACK }),
      },
      bob = 1.4 * Math.sin(t * 4),
      // The wind lifts its bow and carries it on; then it rides level.
      gust = life(t, WIND, WIND + 0.2, WIND + 0.24, WIND + 0.75),
      nose = 0.045 * gust,
      at: Place = (dx, dy) =>
        ship.at({
          x: dx - 5 + 7 * full(t),
          y: dy - dx * nose + (1 - up) * DEEP + bob,
        }),
      pen = aboveFloor(under, s.at({ x: 0, y: WATERLINE }).y),
      down = easeOut(span(t, 0.4, 0.82));
    bank(g, s, FAR, t, true);
    if (up > 0) {
      drawSails(pen, ship, at, down, t, plain);
      hull(pen, ship, at, plain);
      if (!plain) drawPennants(pen, ship, at, t);
    }
    wake(g, s, t);
    bank(g, s, NEAR, t, false);
    // The hull's shade on the cloud it floats in.
    softPool(
      g,
      s,
      { x: 0, y: WATERLINE + 1, w: 196 * up, flat: flat * 0.16 },
      SHADOW,
      0.42 * up,
      plain ? 3 : 6,
    );
  },
};
