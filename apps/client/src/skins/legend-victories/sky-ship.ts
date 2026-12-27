import { smoothstep } from "../../animation/fade-curves";
import { easeOut, mix, span } from "../fx-timing";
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

/**
 * Sky Pirates' victory: their ship surfaces out of a bank of cloud behind
 * the captain, drops its two sails, and they fill.
 *
 * Seconds: cloud from 0, the hull up by 0.5, sails down and full 0.4 to
 * 0.85; it sinks back into the cloud from 1.55, and the cloud goes with it.
 *
 * The bank bends round the winner's own ring, behind it and at its sides, so
 * the ring and the Aura on it stay seen (owner, 22 Dec 2026), and the hull
 * floats behind that, clear of the feet.
 */
const LENGTH = 2.1;
const WOOD = { ink: 0x2c1509, base: 0x9c5a2e, lit: 0xcf8a4c, shade: 0x6a371a };
const TRIM = { ink: 0x6a3606, base: 0xffc53a, lit: 0xfff0a8 };
const SAIL = {
  ink: 0x3a2630,
  base: 0xf7ead0,
  shade: 0xd9bf9c,
  stripe: 0xd8384e,
};
const CLOUD = { ink: 0x7f93bd, base: 0xf4f8ff, shade: 0xc3d2ef };
const LAMP = 0xffd76a;
/** Shade on a cloud: blue, never black. */
const SHADOW = 0x4a5f96;
const MASTS = [-56, 54];

/** The ship's size, and how far behind the feet its keel floats. */
const SIZE = 0.8,
  BACK = -26;
/** Where the bank swallows it. */
const WATERLINE = BACK + 5;
/** How far under the cloud the ship waits. */
const DEEP = 104;
const shipUp = (t: number) =>
  easeOut(span(t, 0.05, 0.5)) * (1 - smoothstep(1.55, 2.02, t));

type Place = (x: number, y: number) => Pt;

/** Its hull from the side, bow to the right: stern castle, waist, bow. */
function hull(g: G, s: Stage, at: Place, plain: boolean) {
  const rail: Pt[] = [
      at(-92, -62),
      at(-60, -60),
      at(-56, -42),
      at(0, -36),
      at(56, -42),
      at(88, -56),
    ],
    keel: Pt[] = [
      at(76, -26),
      at(52, -8),
      at(0, -2),
      at(-60, -6),
      at(-82, -24),
    ];
  // The bowsprit, under the figurehead's gold.
  solidShape(
    g,
    [at(78, -52), at(104, -70), at(105, -67), at(82, -46)],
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
    [at(-87, -62), at(-87, -72), at(-85, -72), at(-85, -62)],
    WOOD.shade,
    WOOD.ink,
    0.8 * s.u,
  );
  solidShape(
    g,
    [at(-91, -72), at(-90, -82), at(-86, -86), at(-82, -82), at(-81, -72)],
    LAMP,
    TRIM.ink,
    1.3 * s.u,
  );
  g.fillStyle(0xffffff, 0.8).fillPoints(
    [at(-88.5, -74), at(-88, -81), at(-86, -82.5), at(-86, -74)],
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

/** A mast with one square sail, `down` of the way unrolled, full of wind. */
function rig(
  g: G,
  s: Stage,
  at: Place,
  x: number,
  down: number,
  t: number,
  plain: boolean,
) {
  const top = -104,
    foot = -50,
    half = 31,
    puff = 5 * down * (1 + 0.12 * Math.sin(t * 7 + x)),
    low = mix(top + 13, foot, down);
  solidShape(
    g,
    [at(x - 1.8, -40), at(x - 1.5, top), at(x + 1.5, top), at(x + 1.8, -40)],
    WOOD.base,
    WOOD.ink,
    1.2 * s.u,
  );
  const edge = (u: number, v: number): Pt => {
      // The wind bellies its foot and draws in its sides.
      const y = mix(top + 7, low, v),
        w = half * (1 - 0.1 * Math.sin(Math.PI * v) + 0.06 * v);
      return at(
        x + u * w + puff * 0.7 * Math.sin(Math.PI * v),
        y + puff * (1 - u * u) * v,
      );
    },
    cloth = (u0: number, u1: number) => [
      ...[0, 0.25, 0.5, 0.75, 1].map((v) => edge(u0, v)),
      ...[0.25, 0.5, 0.75].map((k) => edge(mix(u0, u1, k), 1)),
      ...[1, 0.75, 0.5, 0.25, 0].map((v) => edge(u1, v)),
    ];
  solidShape(g, cloth(-1, 1), SAIL.base, SAIL.ink, 1.7 * s.u);
  for (const [u0, u1] of [
    [-0.68, -0.36],
    [0.02, 0.34],
    [0.7, 1],
  ])
    g.fillStyle(SAIL.stripe).fillPoints(cloth(u0, u1), true);
  if (!plain) {
    g.fillStyle(SAIL.shade, 0.55).fillPoints(cloth(0.62, 1), true);
    g.fillStyle(0xffffff, 0.5).fillPoints(cloth(-0.97, -0.86), true);
  }
  // The yard it hangs from.
  solidShape(
    g,
    [
      at(x - half - 4, top + 5),
      at(x - half - 4, top + 8),
      at(x + half + 4, top + 8),
      at(x + half + 4, top + 5),
    ],
    WOOD.lit,
    WOOD.ink,
    1.2 * s.u,
  );
}

function pennant(g: G, s: Stage, at: Place, x: number, t: number) {
  const y = -104,
    n = 7,
    row = (h: number) =>
      Array.from({ length: n }, (_, i) => {
        const k = i / (n - 1);
        return at(
          x + 1 + 20 * k,
          y + h * (1 - k * 0.8) + 2 * Math.sin(k * 5 - t * 8) * k,
        );
      });
  solidShape(
    g,
    [...row(0), ...row(7).reverse()],
    SAIL.stripe,
    SAIL.ink,
    1 * s.u,
  );
}

/** The bank, puff by puff: a horseshoe open to the front, `[x, y, w, h]`. */
const FAR = [
  [-62, -30, 24, 12],
  [-36, -34, 26, 12],
  [0, -36, 28, 11],
  [36, -34, 26, 12],
  [62, -30, 24, 12],
];
const NEAR = [
  [0, -26, 25, 7.5],
  [-30, -26, 24, 8.5],
  [31, -26, 24, 8.5],
  [-58, -20, 21, 9],
  [59, -20, 21, 9],
  [-80, -10, 19, 8],
  [81, -10, 19, 8],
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

export const SKY_SHIP: DrawnVictory = {
  length: LENGTH,
  still: 1.1,
  reach: { w: 210, h: 118, feet: 0.8 },
  draw(under, x, y, sc, t, flat = 0.42, plain = false) {
    const s = stageAt(x, y, sc),
      a = smoothstep(0, 0.16, t) * (1 - smoothstep(1.78, LENGTH, t)),
      g = faded(under, a),
      up = shipUp(t),
      ship: Stage = {
        ...s,
        u: s.u * SIZE,
        at: (p) => s.at({ x: p.x * SIZE, y: p.y * SIZE + BACK }),
      },
      bob = 1.4 * Math.sin(t * 4),
      at: Place = (dx, dy) => ship.at({ x: dx, y: dy + (1 - up) * DEEP + bob }),
      pen = aboveFloor(g, s.at({ x: 0, y: WATERLINE }).y),
      down = easeOut(span(t, 0.4, 0.82));
    bank(g, s, FAR, t, true);
    for (const mast of MASTS) rig(pen, ship, at, mast, down, t, plain);
    hull(pen, ship, at, plain);
    if (!plain) for (const mast of MASTS) pennant(pen, ship, at, mast, t);
    bank(g, s, NEAR, t, false);
    // The hull's shade on the cloud it floats in.
    softPool(
      g,
      s,
      { x: 0, y: WATERLINE + 1, w: 150 * up, flat: flat * 0.16 },
      SHADOW,
      0.42 * up,
      plain ? 3 : 6,
    );
  },
};
