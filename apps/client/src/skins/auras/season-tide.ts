import {
  dot,
  line,
  shape,
  SHADE,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { bar, ride } from "./critter";
import { posed } from "./posed";
import { bead, corners } from "./round";
import {
  loft,
  solidFaces,
  solidInk,
  standAt,
  type Corner3,
  type Matter,
} from "./solid";
import { still } from "./still-part";

/**
 * Tidal Voyage (Epic, a season's): the fighter stands on an old sea chart, its
 * two ends still curled, and a little ship sails the dotted course round it.
 */
const PARCHMENT = {
  ink: 0x6b4521,
  shade: 0xd0a062,
  base: 0xf5dca6,
  lit: 0xfff1cf,
};
const SEA = { base: 0x7fcfe6, deep: 0x4fb0d2, foam: 0xe9fbff };
const LAND = { ink: 0x3f7a4a, base: 0x8fcb6b, sand: 0xffe9b0 };
const COURSE = 0xc7682c;
/** The chart: half as wide and half as deep as it is, and its rolled ends. */
const CHART = { wide: 49, deep: 43, roll: 4.5 };
/** The course's way round. */
const R = 36;

/** A place on the chart, `x` to the right and `z` toward the camera. */
const on = (s: AuraStage, x: number, z: number, h = 0.8): Pt => ({
  x: s.x + x,
  y: s.y + z * s.flat - h,
});
/** An island: a sandy shore, and green on it. */
function island(g: G, s: AuraStage, x: number, z: number, r: number) {
  const blob = (grow: number, color: number, h: number) =>
    shape(
      g,
      line(
        (b) =>
          on(
            s,
            x + Math.cos(b) * r * grow * (1 + 0.12 * Math.sin(2 * b + x)),
            z + Math.sin(b) * r * grow * 0.86,
            h,
          ),
        0,
        TAU,
        corners(g, 8),
      ).slice(1),
      color,
    );
  blob(1.24, LAND.sand, 0.8);
  blob(0.86, LAND.ink, 1);
  blob(0.78, LAND.base, 2.4);
}
const chart = still((g, s) => {
  const { wide, deep, roll } = CHART,
    /** Bare parchment from `x0` to `x1` and `z0` to `z1`. */
    sheet = (x0: number, x1: number, z0: number, z1: number) =>
      shape(
        g,
        [on(s, x0, z0), on(s, x1, z0), on(s, x1, z1), on(s, x0, z1)],
        PARCHMENT.base,
      ),
    band = (
      from: number,
      to: number,
      z: number,
      h: [number, number],
      color: number,
    ) =>
      strip(
        g,
        [on(s, from, z, h[0]), on(s, to, z, h[0])],
        [on(s, from, z, h[1]), on(s, to, z, h[1])],
        color,
      );
  // The shadow under its near edge.
  strip(
    g,
    [on(s, -wide + 1, deep, -3.6), on(s, wide + 5, deep, -3.6)],
    [on(s, -wide + 1, deep, 0), on(s, wide + 5, deep, 0)],
    SHADE,
    0.32,
  );
  band(-wide, wide, deep, [-1.6, 1], PARCHMENT.ink);
  // Only its margin: the sea covers the rest.
  const [sideways, along] = [37, 34];
  sheet(-wide, wide, -deep, -along);
  sheet(-wide, wide, along, deep);
  sheet(-wide, -sideways, -along, along);
  sheet(sideways, wide, -along, along);
  // The sea on it, with a ragged shore.
  const shore = (r: number) =>
    line(
      (b) => {
        // Square, with its corners off.
        const q = 1 / (Math.cos(b) ** 6 + Math.sin(b) ** 6) ** (1 / 6);
        return on(
          s,
          Math.cos(b) * q * r + Math.sin(5 * b) * 0.9,
          Math.sin(b) * q * (r - 3) + Math.cos(4 * b) * 0.9,
        );
      },
      0,
      TAU,
      corners(g, 24),
    );
  strip(g, shore(43.4), shore(41.6), SEA.deep);
  strip(g, shore(42), shore(20), SEA.base);
  strip(g, shore(20.2), shore(0), SEA.base);
  // Its course, dot by dot.
  for (let i = 0; i < 20; i++) {
    const a = ((i + 0.5) / 20) * TAU;
    bead(g, spot(s, a, R, 0.8), 1.5, COURSE, {
      few: 4,
      high: 1.5 * s.flat + 0.3,
    });
  }
  island(g, s, -33, -28, 7);
  island(g, s, 28, -31, 5.6);
  island(g, s, 33, 27, 7);
  island(g, s, -30, 30, 5.4);
  // The ends that curl up: a roll seen from above.
  for (const side of [-1, 1]) {
    const x = side * (wide + 1),
      way = (dx: number, h: number) =>
        [-deep - 0.5, deep + 0.5].map((z) => on(s, x + dx, z, h));
    strip(g, way(-roll - 1.2, 4), way(roll + 1.2, 4), PARCHMENT.ink);
    strip(g, way(-roll, 4), way(roll, 4), PARCHMENT.base);
    strip(g, way(-roll * 0.7, 4), way(-roll * 0.1, 4), PARCHMENT.lit);
    strip(g, way(roll * 0.45, 4), way(roll, 4), PARCHMENT.shade);
    // Its near end, wound up.
    const end = on(s, x, deep + 0.5, 4);
    for (const [r, color] of [
      [roll + 1.2, PARCHMENT.ink],
      [roll, PARCHMENT.shade],
      [roll * 0.62, PARCHMENT.ink],
      [roll * 0.4, PARCHMENT.lit],
    ] as const)
      bead(g, end, r, color, { few: 8 });
  }
});

/** The ship: `u` the way it sails, its water line at 0. */
const WOOD: Matter = {
    ink: 0x4d2a14,
    shade: 0x8c4f27,
    base: 0xbd7439,
    lit: 0xe9b071,
  },
  SAIL: Matter = {
    ink: 0x4d2a14,
    shade: 0xd8cfe6,
    base: 0xfff7ea,
    lit: 0xffffff,
  };
const across = (
  u: readonly [low: number, high: number],
  v: readonly [low: number, high: number],
  h: readonly [low: number, high: number],
): Corner3[] => [
  [u[0], -v[0], h[0]],
  [u[1], -v[1], h[1]],
  [u[1], v[1], h[1]],
  [u[0], v[0], h[0]],
];
const HULL = loft(
    across([-8, -10.5], [2.4, 3.8], [0, 8]),
    across([-3, -3], [3, 4.8], [-0.6, 5.6]),
    across([5, 5.6], [2.6, 4.2], [-0.6, 5.6]),
    across([9.6, 13.4], [0.3, 0.6], [0, 8]),
  ),
  /** A sail, full of wind: wider across than along. */
  sail = (u: number, low: number, high: number, half: number) =>
    loft(
      [
        [u, -half, low],
        [u, half, low],
        [u, half * 0.8, high],
        [u, -half * 0.8, high],
      ],
      [
        [u + 3, -half * 0.8, low + 1],
        [u + 3, half * 0.8, low + 1],
        [u + 3, half * 0.62, high - 1.4],
        [u + 3, -half * 0.62, high - 1.4],
      ],
    ),
  SAILS = [sail(-6, 9, 19.5, 6.4), sail(2.6, 8.6, 21, 7)];
const ship = posed((g, s, a, k) => {
  const at = standAt(s, a, k, { short: 0.72, wide: 1.1 }),
    away = Math.cos(a) < 0,
    water = at.at([0, 0, 0]);
  bead(g, water, 12 * k, SEA.foam, { few: 10, high: 8 * k * s.flat });
  bead(g, water, 10 * k, SEA.deep, { few: 10, high: 6.4 * k * s.flat });
  for (const u of [-5.6, 3])
    bar(g, at.at([u, 0, 5]), at.at([u, 0, 23]), [1.2 * k, 1 * k], WOOD.ink);
  solidInk(g, at, HULL, WOOD.ink, 1.2 * k);
  for (const one of SAILS) solidInk(g, at, one, SAIL.ink, 1.1 * k);
  solidFaces(g, at, HULL, WOOD);
  for (const one of away ? [...SAILS].reverse() : SAILS)
    solidFaces(g, at, one, SAIL);
  // Its flag flies from the taller mast.
  const top = at.at([3, 0, 24.6]);
  shape(
    g,
    [
      { x: top.x, y: top.y - 2.6 * k },
      { x: top.x + Math.sin(a) * 6 * k, y: top.y },
      { x: top.x, y: top.y + 2.4 * k },
    ],
    COURSE,
  );
});

export function drawSeasonTide(s: AuraStage) {
  chart(s.back, s);
  const a = turnAt(s) + 1.1,
    { g, p, k } = ride(s, a, R, 1 + 0.5 * swing(s, 2200), [0.9, 1.08]);
  ship(g, s, p, a, k);
  if (s.lavish)
    for (const n of [1, 2]) {
      // The wake it leaves, two soft marks that follow it.
      const q = spot(s, a - 0.26 - n * 0.14, R, 0.9);
      dot(s.back, q, 2.6 - n * 0.7, SEA.foam, 0.7 - n * 0.2);
    }
}
