import { lerpColor } from "../fx-timing";
import {
  dot,
  drawsTriangles,
  flatRing,
  floorShade,
  glint,
  passing,
  shape,
  spot,
  strip,
  TAU,
  turnAt,
  type AuraStage,
  type Corner,
  type G,
  type Pt,
} from "./aura-kit";
import { bead } from "./round";
import { still } from "./still-part";
import { lightOn } from "./wall-light";

/**
 * Champion's Belt (Legendary, an achievement's reward): a title belt lies
 * buckled round the fighter, standing on its edge. Oxblood leather between two
 * gold cords, a great gold plate with a star in front, a cut stone on each of
 * the four beside it; behind the fighter you look at its suede lining and the
 * row of studs it closes with. A gleam goes round it from plate to plate.
 *
 * Its middle is the middle of the floor, so it lies round both feet alike from
 * every side (tests/unit/champions-belt.test.ts).
 */
const LEATHER = { ink: 0x2e0d1c, shade: 0x5f1730, base: 0x8f2642 };
const SUEDE = { shade: 0x8a5a3c, base: 0xc08a5c, seam: 0x6e4228 };
const GOLD = {
  ink: 0x4a2710,
  deep: 0x9c5f14,
  shade: 0xd08a20,
  base: 0xf6bd3c,
  /** The cord's upper edge, one tone all the way round. */
  top: 0xffd468,
  lit: 0xffe28a,
  gleam: 0xfffbe2,
};
const STONE = { ink: 0x12315e, shade: 0x1f66b8, base: 0x45a4ee, lit: 0xc9f0ff };

/** The strap: how far in and out it stands, and its two edges. */
const STRAP = { in: 54.5, out: 58, low: 1.6, high: 12.6 };
const MIDDLE = (STRAP.low + STRAP.high) / 2;
/** The great plate lies nearest the camera. */
const FRONT = TAU / 4;
/** The small plates, as angles from it, the far ones first. */
const PLATES = [-1.3, 1.3, -0.82, 0.82].map((by) => FRONT + by);

const leather = (a: number) =>
  lerpColor(LEATHER.shade, LEATHER.base, lightOn(a));
const suede = (a: number) =>
  lerpColor(SUEDE.shade, SUEDE.base, lightOn(a + Math.PI));
const cord = (a: number) => lerpColor(GOLD.shade, GOLD.lit, lightOn(a));

/** An upright face `r` out, from `a0` to `a1`, colored by the way it faces. */
function face(
  g: G,
  s: AuraStage,
  [a0, a1]: readonly [number, number],
  r: number,
  [low, high]: readonly [number, number],
  color: (a: number) => number,
) {
  const n = drawsTriangles(g) ? 8 : 32,
    step = (a1 - a0) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [a0 + i * step, a0 + (i + 1) * step];
    // A 2D canvas shows a hair between two pieces: each reaches under the next.
    const to = drawsTriangles(g) || i === n - 1 ? b : b + step * 0.2;
    strip(
      g,
      [spot(s, a, r, low), spot(s, to, r, low)],
      [spot(s, a, r, high), spot(s, to, r, high)],
      color((a + b) / 2),
    );
  }
}
/** A row of stitches along the strap, `h` up. */
function stitches(
  g: G,
  s: AuraStage,
  [a0, a1]: readonly [number, number],
  r: number,
  h: number,
  color: number,
) {
  const n = Math.round((a1 - a0) / 0.07);
  for (let i = 0; i < n; i++) {
    const a = a0 + ((i + 0.25) / n) * (a1 - a0),
      b = a + ((a1 - a0) / n) * 0.55;
    strip(
      g,
      [spot(s, a, r, h - 0.35), spot(s, b, r, h - 0.35)],
      [spot(s, a, r, h + 0.35), spot(s, b, r, h + 0.35)],
      color,
    );
  }
}

/** The half behind the fighter: the lining, and the studs it closes with. */
const behind = still((g, s) => {
  const half = [Math.PI, TAU] as const,
    n = drawsTriangles(g) ? 10 : 48,
    ring = (r0: number, r1: number, h: number, color: number) =>
      flatRing(g, s, [r0, r1], h, color, { from: Math.PI, to: TAU, n });
  floorShade(s, STRAP.out + 1, drawsTriangles(g) ? 0.6 : 0.42);
  // Its outline at the foot, and over the far edge.
  ring(STRAP.in - 1.3, STRAP.out, STRAP.low - 0.6, LEATHER.ink);
  ring(STRAP.in, STRAP.out + 1.4, STRAP.high, LEATHER.ink);
  face(g, s, half, STRAP.in, [STRAP.low, STRAP.high], suede);
  if (!drawsTriangles(g))
    for (const h of [STRAP.low + 1.8, STRAP.high - 1.8])
      stitches(g, s, half, STRAP.in, h, SUEDE.seam);
  ring(STRAP.in, STRAP.out, STRAP.high, GOLD.top);
  // The end that overlaps, and its studs.
  const back = -FRONT,
    end = (a: number) => [
      spot(s, a, STRAP.in, STRAP.low),
      spot(s, a, STRAP.in, STRAP.high),
    ];
  strip(g, end(back + 0.3), end(back + 0.325), SUEDE.seam);
  for (let i = -2; i <= 2; i++) {
    const p = spot(s, back + i * 0.11, STRAP.in, MIDDLE);
    bead(g, p, 2.3, GOLD.ink);
    bead(g, p, 1.6, GOLD.base);
    if (!drawsTriangles(g))
      bead(g, { x: p.x - 0.4, y: p.y - 0.5 }, 0.7, GOLD.gleam);
  }
});

/** The half in front: leather between two gold cords. */
const before = still((g, s) => {
  const half = [0, Math.PI] as const,
    { low, high, out } = STRAP,
    n = drawsTriangles(g) ? 10 : 48;
  face(g, s, half, out + 0.9, [low - 1.3, low + 0.4], () => LEATHER.ink);
  face(g, s, half, out, [low + 1.3, high - 1.3], leather);
  face(g, s, half, out + 0.4, [low, low + 1.5], cord);
  face(g, s, half, out + 0.4, [high - 1.5, high], cord);
  flatRing(g, s, [STRAP.in, out + 0.4], high, GOLD.top, { to: Math.PI, n });
  if (drawsTriangles(g)) return;
  flatRing(g, s, [STRAP.in - 0.9, STRAP.in], high, LEATHER.ink, {
    to: Math.PI,
    n,
  });
  for (const h of [low + 2.7, high - 2.7])
    stitches(g, s, half, out, h, GOLD.lit);
});

/** A plate's own flat face, leaning on the strap at `a`: `u` along the strap
 *  from its middle, `v` up from it, `thick` out from the strap. */
const faceAt =
  (s: AuraStage, a: number, thick = 0) =>
  ([u, v]: Corner): Pt => {
    const p = spot(s, a, STRAP.out + 0.6 + thick, MIDDLE + v);
    return {
      x: p.x + Math.sin(a) * u,
      y: p.y - Math.cos(a) * u * s.flat,
    };
  };
/** A cut plate's corners: a box with its four corners cut off. */
const cutBox = (w: number, h: number, cut: number): Corner[] => [
  [-w + cut, h],
  [w - cut, h],
  [w, h - cut],
  [w, cut - h],
  [w - cut, -h],
  [cut - w, -h],
  [-w, cut - h],
  [-w, h - cut],
];
const oval = (w: number, h: number, n: number): Corner[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU;
    return [Math.cos(a) * w, Math.sin(a) * h];
  });

/** A small plate, a cut stone set in it. */
const smallPlate = (a: number) =>
  still((g, s) => {
    const at = faceAt(s, a),
      high = faceAt(s, a, 1.2),
      put = (to: typeof at, corners: Corner[], color: number) =>
        shape(g, corners.map(to), color);
    put(at, cutBox(8.4, 8.6, 3.2), GOLD.ink);
    put(at, cutBox(7.2, 7.4, 2.8), GOLD.shade);
    put(high, cutBox(6.6, 6.8, 2.6), lerpColor(GOLD.base, GOLD.lit, 0.3));
    // A sunk field round the stone.
    put(high, oval(5, 5.2, drawsTriangles(g) ? 8 : 16), GOLD.deep);
    const [top, right, low, left]: Corner[] = [
        [0, 4.4],
        [3.9, 0],
        [0, -4.4],
        [-3.9, 0],
      ],
      middle: Corner = [-0.5, 0.6];
    put(high, [top, right, low, left], STONE.ink);
    const cut = (k: Corner): Corner => [k[0] * 0.8, k[1] * 0.8];
    put(high, [cut(top), cut(left), middle], STONE.lit);
    put(high, [cut(top), cut(right), middle], STONE.base);
    put(high, [cut(left), cut(low), middle], STONE.base);
    put(high, [cut(right), cut(low), middle], STONE.shade);
  });
const SMALL = PLATES.map((a) => ({ a, draw: smallPlate(a) }));

/** The five points of a star, each a lit and a shaded half. */
function star(g: G, at: (c: Corner) => Pt, r: number, tones: [number, number]) {
  const ray = (i: number, d: number): Corner => {
    const a = TAU / 4 + (i / 10) * TAU;
    return [Math.cos(a) * d * r, Math.sin(a) * d * r];
  };
  for (let i = 0; i < 10; i += 2)
    for (const [side, tone] of [
      [1, tones[0]],
      [-1, tones[1]],
    ])
      shape(
        g,
        [[0, 0] as Corner, ray(i, 1), ray(i + side, 0.45)].map(at),
        tone,
      );
}

/** The great plate: two wings, and a round shield with a beaded rim. */
const GREAT = { w: 15.5, h: 9.6, wing: 25, beads: 18 };
const greatPlate = still((g, s) => {
  const at = faceAt(s, FRONT, 0.6),
    high = faceAt(s, FRONT, 1.8),
    few = drawsTriangles(g),
    round = few ? 14 : 36,
    put = (to: typeof at, corners: Corner[], color: number) =>
      shape(g, corners.map(to), color);
  // Its wings, three feathers of gold a side.
  for (const way of [-1, 1]) {
    const wing = (grow: number, color: number) =>
      put(
        at,
        [
          [way * 10, 7.6 + grow],
          [way * (GREAT.wing - 3 + grow), 6 + grow],
          [way * (GREAT.wing + grow), 0],
          [way * (GREAT.wing - 3 + grow), -6 - grow],
          [way * 10, -7.6 - grow],
        ],
        color,
      );
    wing(1.2, GOLD.ink);
    wing(0, way < 0 ? GOLD.base : GOLD.shade);
    for (const v of [-2.2, 2.2])
      put(
        at,
        [
          [way * 12, v + 0.5],
          [way * (GREAT.wing - 1.6), v * 0.8 + 0.3],
          [way * (GREAT.wing - 1.6), v * 0.8 - 0.3],
          [way * 12, v - 0.5],
        ],
        GOLD.deep,
      );
    put(
      at,
      [
        [way * 11, 7],
        [way * (GREAT.wing - 3.2), 5.5],
        [way * (GREAT.wing - 3.8), 4.3],
        [way * 11, 5.7],
      ],
      GOLD.lit,
    );
  }
  // The shield's rim of beads, which shows past it all round.
  const rim = Array.from({ length: GREAT.beads }, (_, i) => {
    const a = ((i + 0.5) / GREAT.beads) * TAU;
    return at([Math.cos(a) * GREAT.w, Math.sin(a) * GREAT.h]);
  });
  put(at, oval(GREAT.w + 1.5, GREAT.h + 1.5, round), GOLD.ink);
  for (const p of rim) bead(g, p, 2.5, GOLD.ink, { few: 5 });
  for (const p of rim) bead(g, p, 1.6, GOLD.base, { few: 5 });
  put(high, oval(GREAT.w - 1, GREAT.h - 1, round), GOLD.shade);
  put(high, oval(GREAT.w - 1.8, GREAT.h - 1.7, round), GOLD.lit);
  put(high, oval(GREAT.w - 3.4, GREAT.h - 2.9, round), LEATHER.shade);
  // The star on it, ink round it.
  star(g, high, 7.6, [GOLD.ink, GOLD.ink]);
  star(g, high, 6.2, [GOLD.lit, GOLD.base]);
});

/** How strongly the gleam lies on what is at `a`, as it goes round. */
const gleamOn = (s: AuraStage, a: number) =>
  s.reduced ? 0 : passing((turnAt(s) - a) / TAU, 0.11);
const shone = (k: number) => (color: number) =>
  lerpColor(color, GOLD.gleam, 0.45 * k);

export function drawChampionsBelt(s: AuraStage) {
  behind(s.back, s);
  before(s.front, s);
  for (const { a, draw } of SMALL) draw(s.front, s, shone(gleamOn(s, a)));
  greatPlate(s.front, s, shone(gleamOn(s, FRONT)));
  if (!s.lavish) return;
  // Where the gleam is, the corner of the plate sparkles.
  for (const { a } of SMALL)
    glint(s.front, faceAt(s, a, 1.2)([-4.6, 5]), 6.5, gleamOn(s, a));
  glint(s.front, faceAt(s, FRONT, 1.8)([-9.5, 6]), 9, gleamOn(s, FRONT));
  // And on the far side it runs along the gold edge.
  const a = turnAt(s) % TAU,
    far = Math.max(0, -Math.sin(a));
  if (far > 0.05)
    dot(
      s.back,
      spot(s, a, (STRAP.in + STRAP.out) / 2, STRAP.high),
      2.2 * far,
      GOLD.gleam,
      0.9 * far,
    );
}
