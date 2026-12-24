/**
 * What rises behind the Peaks' road, west to east and always a little
 * higher: the village's benches with its upper houses, the red canyon, the
 * Wish Wall, the grove's far trees, the High Steps under the Terrace. Each
 * runs down behind the ground, which is laid over its foot (cover.ts).
 */
import {
  bloom,
  clamp01,
  fbm,
  grain,
  hash01,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  peaksHouse,
  type PeaksHouse,
} from "../../../../comic/scenery/paint/peaks-houses";
import {
  DUSK,
  PEAKS,
  aired,
  peaksShade,
} from "../../../../comic/scenery/paint/peaks-light";
import { chestnutTree } from "../../../../comic/scenery/paint/peaks-props";
import {
  along,
  bench,
  type Bench,
} from "../../../../comic/scenery/paint/peaks-rock";
import { candleGroup } from "../../../../comic/scenery/paint/peaks-wax";
import {
  mass,
  talus,
  type Mass,
} from "../../../../comic/scenery/paint/sandstorm-rock";
import { HORIZON_Y } from "../trail-camera";
import { zoneOf } from "../zones";
import { BACK_Y, type Zone } from "./zones";

type Pt = readonly [number, number];

/** The mount's flank from the horizon down, ash-grey in the haze. */
export function farSlope(c: Ctx, x1: number) {
  const rim: [number, number][] = [];
  for (let x = 0; x <= x1; x += 8)
    rim.push([
      x,
      HORIZON_Y +
        6 +
        (fbm(x / 160, 2, 141, 3) - 0.5) * 26 +
        clamp01(1 - (x1 - x) / 260) ** 2 * (BACK_Y - HORIZON_Y),
    ]);
  trace(c, [[0, BACK_Y + 30], ...rim, [x1, BACK_Y + 30]]);
  grain(
    c,
    { x: 0, y: HORIZON_Y - 20, w: x1, h: BACK_Y - HORIZON_Y + 50 },
    2,
    (x, y) => [
      ...aired(
        DUSK,
        PEAKS.basaltShade,
        (fbm(x / 60, y / 14, 142, 4) - 0.5) * 0.8,
        0.62 - ((y - HORIZON_Y) / (BACK_Y - HORIZON_Y)) * 0.3,
      ),
      255,
    ],
  );
}

/** A bench across `x0`..`x1`: its edge at `y`, turned down at open ends. */
const shelf = (
  x0: number,
  x1: number,
  y: number,
  more: Pick<Bench, "seed"> & Partial<Bench>,
  drop: readonly [number, number] = [34, 34],
): Bench => ({
  edge: [
    [x0, y + drop[0]],
    [x0 + 60, y + drop[0] * 0.3],
    [(x0 + x1) / 2, y - 6],
    [x1 - 60, y + drop[1] * 0.3],
    [x1, y + drop[1]],
  ],
  top: 16,
  wall: 110,
  col: 13,
  ...more,
});

const ROOFS = ["honey", "plum", "rust", "slate", "brick"] as const;

/** The upper houses, small and cold, standing on a bench. */
function upperHouses(c: Ctx, b: Bench, xs: readonly number[], s: number) {
  xs.forEach((x, i) => {
    const seed = b.seed + i * 3 + 1;
    const h: PeaksHouse = {
      x,
      y: along(b.edge, x) - 4,
      s: s * (0.9 + hash01(seed, 2) * 0.2),
      roof: ROOFS[(seed + i) % ROOFS.length],
      wood: PEAKS.wood,
      gable: i % 2 === 0,
      seed,
      far: b.far,
    };
    peaksHouse(c, h, DUSK);
  });
}

/** The village's lower bench, above the houses on the road. */
export const lowBench = ({ x0, x1 }: Zone, seed: number): Bench =>
  shelf(x0 - 20, x1 + 10, 386, { seed, far: 0.16 }, [x0 ? 30 : 4, 34]);

/** Hearthhollow going up the slope: two benches, houses on the lower. */
function village(c: Ctx, z: Zone, seed: number) {
  const { x } = z;
  const up = shelf(x - 170, x + 190, 326, { seed, far: 0.34, col: 9 });
  const low = lowBench(z, seed + 1);
  bench(c, up, DUSK);
  upperHouses(c, up, [x - 96, x + 104], 42);
  bench(c, low, DUSK);
  for (const [dx, h] of [
    [-206, 92],
    [214, 84],
  ])
    chestnutTree(
      c,
      x + dx,
      along(low.edge, x + dx) - 5,
      h,
      seed + h,
      DUSK,
      0.16,
    );
  upperHouses(c, low, [x - 128, x - 40, x + 62, x + 142], 58);
  candleGroup(c, x + 8, along(low.edge, x + 8) - 2, 40, seed + 5, DUSK, 0.16);
}

/** A flat-topped wall of the canyon: its skyline in steps, `h` at most. */
const mesa = (x0: number, x1: number, y: number, seed: number): Mass => {
  const w = x1 - x0;
  const at = (u: number, down: number): Pt => [x0 + w * u, y + down];
  return {
    top: [
      [x0, BACK_Y - 18],
      at(0.035, 150),
      at(0.15, 142),
      at(0.19, 66),
      at(0.36, 58),
      at(0.4, 6),
      at(0.67, 0),
      at(0.71, 74),
      at(0.86, 84),
      at(0.9, 158),
      at(0.985, 166),
      [x1, BACK_Y - 16],
    ],
    foot: BACK_Y + 14,
    band: 13,
    relief: 120,
    seed,
    k: -0.04,
    far: 0.06,
  };
};

/** Sandstorm Canyon: a wall behind each of its two stops, mesas past them. */
function canyon(c: Ctx, west: Zone, east: Zone) {
  const [x0, x1] = [west.x0, east.x1];
  mass(
    c,
    {
      ...mesa(x0 + 330, x1 - 330, 262, 921),
      band: 8,
      relief: 60,
      far: 0.5,
    },
    DUSK,
  );
  bloom(c, (x0 + x1) / 2, BACK_Y - 30, 420, 60, DUSK.haze, 0.35);
  const walls = [
    mesa(x0 + 16, west.x1 - 40, 206, 922),
    mesa(east.x0 + 48, x1 - 14, 176, 923),
  ];
  for (const m of walls) {
    mass(c, m, DUSK);
    talus(
      c,
      m.top[0][0] + 10,
      m.top[m.top.length - 1][0] - 10,
      BACK_Y + 2,
      m.seed + 8,
      DUSK,
      0.08,
    );
  }
}

/** The shade a wall throws on the ground before it, away from the west. */
export function wallShade(c: Ctx, x0: number, x1: number, deep = 26) {
  peaksShade(
    c,
    (g) => {
      trace(g, [
        [x0, BACK_Y - 8],
        [x1, BACK_Y - 8],
        [x1 + deep * 2.4, BACK_Y + deep * 0.5],
        [x1 + deep, BACK_Y + deep],
        [x0 + deep, BACK_Y + deep],
      ]);
      g.fill();
    },
    0.42,
    8,
  );
}

/** The grove going on behind the road, crown against crown in the haze. */
function farGrove(c: Ctx, z: Zone) {
  const w = z.x1 - z.x0;
  for (const [row, y, h, far, n] of [
    [0, 356, 52, 0.56, 16],
    [1, 384, 68, 0.4, 13],
    [2, 418, 88, 0.22, 10],
  ])
    for (let i = 0; i < n; i++)
      chestnutTree(
        c,
        z.x0 +
          14 +
          ((i + 0.5) / n) * (w - 28) +
          (hash01(i, 670 + row) - 0.5) * 22,
        y + hash01(i, 672 + row) * 7,
        h * (0.86 + hash01(i, 674 + row) * 0.28),
        900 + row * 50 + i,
        DUSK,
        far,
      );
}

/** The benches of the High Steps, and the cliff the Terrace stands on. */
export const CLIFF_Y = 262;
export const RING_BENCH_Y = 330;
function highSteps(c: Ctx, ring: Zone, stair: Zone) {
  bench(
    c,
    shelf(ring.x - 60, stair.x0 + 90, 268, { seed: 841, far: 0.24, wall: 130 }),
    DUSK,
  );
  bench(
    c,
    shelf(
      ring.x0 - 26,
      stair.x0 + 60,
      RING_BENCH_Y,
      { seed: 842, far: 0.1, wall: 170, col: 15 },
      [66, 0],
    ),
    DUSK,
  );
  const [x0, x1] = [stair.x0 - 18, stair.x1 + 20];
  bench(
    c,
    {
      edge: [
        [x0, CLIFF_Y + 74],
        [x0 + 26, CLIFF_Y + 26],
        [x0 + 74, CLIFF_Y],
        [x1 - 84, CLIFF_Y],
        [x1 - 40, CLIFF_Y + 44],
        [x1, CLIFF_Y + 128],
      ],
      top: 15,
      wall: 210,
      col: 17,
      seed: 851,
      far: 0.05,
    },
    DUSK,
  );
}

/** All of it, farthest first. The Wish Wall is its own (wish-wall.ts). */
export function slopes(c: Ctx, zones: readonly Zone[]) {
  const [cold, red, embers, lit, grove, ring, stair] = (
    [
      "hearthhollow",
      "redCanyon",
      "emberRain",
      "firstHearth",
      "chestnutGrove",
      "brazierRing",
      "terraceStair",
    ] as const
  ).map((s) => zoneOf(zones, s));
  if (cold) village(c, cold, 140);
  if (lit) village(c, lit, 170);
  if (red && embers) canyon(c, red, embers);
  if (grove) farGrove(c, grove);
  if (ring && stair) highSteps(c, ring, stair);
}
