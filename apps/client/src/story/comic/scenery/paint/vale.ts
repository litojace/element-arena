/**
 * Stonewool Vale's pictures (docs/story-scenery.md), each painted whole by
 * scripts/story-paint and shipped as WebP in scenery/painted/:
 *
 * - `vale-far`: the sky, the far range, the mesas, the Coliseum, opaque;
 * - `vale-clouds`: the near cotton clouds, drifting over the far layer;
 * - `vale-birds`: a few birds that glide across it;
 * - `vale-mid`: the hills, the plain, the road, the pines, the signpost,
 *   the well, the walls, the sheep: where the cast stands;
 * - `vale-near`: the tuft that frames the opening shot, bottom left;
 * - `burst-near`: the KRUMP panel's clods in the air;
 * - `vale-boulder`: the boulder across the road (Terradon asleep), a
 *   prop the panels place by its spot;
 * - `vale-far-soft`, `vale-mid-soft`: far and middle out of focus, for
 *   close panels (painted from the sharp ones by build.ts).
 *
 * Composition (parts of the width): tall pieces stand outside the cast's
 * span (vale-frame.ts CAST); behind the cast only what lies low and far.
 */
import {
  BIRDS_SIZE,
  birds,
  cottonClouds,
  horizonBank,
  skyDome,
  wisps,
} from "./vale-sky";
import { coliseum, farPlain, farRange, mesa } from "./vale-land";
import {
  CLODS_SIZE,
  NEAR_SIZE,
  RB,
  RT,
  clods,
  hillRow,
  hillsOf,
  type Hill,
  nearTuft,
  plain,
  road,
  rowTop,
  tufts,
  verge,
} from "./vale-ground";
import {
  bush,
  cottage,
  fieldGate,
  pineShade,
  pineTree,
  rock,
  roundTree,
  roundTreeShade,
  sheep,
  signpost,
  stoneWall,
  well,
  windmill,
} from "./vale-props";
import { CAST, FRAME, HORIZON } from "../vale-frame";
import type { Ctx } from "./brush";
import { BOULDER_SIZE, boulder } from "./vale-boulder";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** One picture: its size, whether it covers every pixel, how it's painted. */
export interface ScenePicture {
  /** Its size in the frame's units (what the painter draws to). */
  w: number;
  h: number;
  opaque?: boolean;
  /**
   * Pixels per unit it is saved at (build.ts): 1 unless given. The big
   * layers are saved at DEN_SCALE.
   */
  scale?: number;
  paint(c: Ctx): void;
}

/**
 * Pixels per frame unit the big layers are saved at: 720 px tall, a den's
 * own 1 px a drawing unit (lobby-dens/paint-kit.ts paintScale), and the
 * dens' pen exactly (pen() draws at INK_LINE of a den width at this scale).
 * At 900 px their decoded pixels took 61 to 65 MB at 844x390 3x; at 720,
 * 39 MB, looking the same (docs/story-scenery.md, "Memory").
 */
export const DEN_SCALE = 720 / FRAME.h;

function far(c: Ctx) {
  skyDome(c);
  wisps(c);
  horizonBank(c);
  farRange(c);
  mesa(c, -60, W * 0.34, HY - 190, 3);
  mesa(c, W * 0.66, W + 80, HY - 215, 8);
  coliseum(c, COLISEUM_X * W);
  farPlain(c);
}

/** Where the Coliseum stands on the horizon, as a part of the width. */
const COLISEUM_X = 0.535;
/**
 * A row of hills kept low in front of the Coliseum (no higher than
 * `most`), so its gate shows whole (03-chapter-1.md, panel 1: "its gates
 * shut").
 */
const underColiseum = (row: Hill[], most: number): Hill[] =>
  row.map((hill) =>
    Math.abs(hill.x - COLISEUM_X * W) < hill.w + W * 0.07
      ? { ...hill, h: Math.min(hill.h, most) }
      : hill,
  );

/** Tall things stand only outside the cast's span. */
const clearOfCast = (x: number) => x < CAST.from * W || x > CAST.to * W;

function mid(c: Ctx) {
  // Three rows of hills under the horizon, farthest first: field walls
  // along their slopes, bushes, sheep, a windmill on a rise, pines on the
  // high ground to the west.
  const hills1 = underColiseum(hillsOf(7, 4, 70), 28);
  const row1 = rowTop(HY + 34, hills1);
  hillRow(c, HY + 34, hills1, H, 4, 0.4, 6);
  // The windmill on the rise behind Pillarfoot's cottages, east.
  windmill(c, W * 0.712, row1(W * 0.712) + 8, 82, 0.36);
  for (let i = 0; i < 9; i++) {
    const x = W * (0.02 + i * 0.026);
    pineTree(c, x, row1(x) + 10, 44 + (i % 3) * 14, 60 + i, 0.4);
  }
  for (let i = 0; i < 14; i++) {
    const x = W * (0.3 + i * 0.03);
    bush(c, x, row1(x) + 16 + (i % 3) * 5, 7 + (i % 4), 200 + i, 0.4);
  }
  const hills2 = underColiseum(hillsOf(6, 6, 72), 68);
  const row2 = hillRow(c, HY + 84, hills2, H, 6, 0.24, 8);
  for (const [x0, x1, seed] of [
    [W * 0.33, W * 0.46, 1],
    [W * 0.5, W * 0.66, 2],
  ] as const) {
    const path: [number, number][] = [];
    for (let x = x0; x <= x1; x += 24) path.push([x, row2(x) + 20]);
    stoneWall(c, path, () => 5, seed, 0.3);
  }
  sheep(c, W * 0.385, row2(W * 0.385) + 30, 26, 1, -1, true, 0.24);
  sheep(c, W * 0.42, row2(W * 0.42) + 40, 28, 2, 1, false, 0.22);
  sheep(c, W * 0.6, row2(W * 0.6) + 34, 24, 3, 1, true, 0.24);
  // Pillarfoot's nearest cottages, far off on the east, chimneys smoking.
  for (const [k, s, seed] of [
    [0.7, 44, 1],
    [0.728, 38, 2],
    [0.752, 46, 3],
  ] as const)
    cottage(c, W * k, row2(W * k) + 22, s, seed, 0.26);
  for (let i = 0; i < 10; i++) {
    const x = W * (0.05 + i * 0.1 + (i % 2) * 0.02);
    bush(c, x, row2(x) + 26 + (i % 3) * 6, 12 + (i % 3) * 3, 300 + i, 0.22);
  }
  const hills3 = hillsOf(5, 9, 46);
  const row3 = hillRow(c, HY + 128, hills3, H, 9, 0.1, 10);
  // A wall climbing the nearest hill on the west, down to the road.
  stoneWall(
    c,
    [
      [W * 0.015, RT - 6],
      [W * 0.09, row3(W * 0.09) + 30],
      [W * 0.2, row3(W * 0.2) + 14],
    ],
    (y) => 6 + ((y - HY) / (RT - HY)) * 14,
    5,
    0.08,
  );
  // The plain in front of the hills, down to the frame's foot, and the
  // road across it: ground first, so what stands on it casts its shade.
  plain(c, HY + 136);
  tufts(c, HY + 136, RT, 900, 3, 12, 0.1);
  road(c);
  // Field wall behind the road on the east, broken for a gate.
  const wallY = RT - 22;
  stoneWall(
    c,
    [
      [W * 0.7, wallY],
      [W * 0.79, wallY - 2],
    ],
    () => 22,
    7,
  );
  stoneWall(
    c,
    [
      [W * 0.82, wallY - 3],
      [W + 20, wallY - 6],
    ],
    () => 22,
    8,
  );
  fieldGate(c, W * 0.79, W * 0.82, wallY - 2, 22);
  // Low rocks and bushes on the plain behind the cast, small and far.
  rock(c, W * 0.44, HY + 158, 11, 22, 0.1);
  rock(c, W * 0.57, HY + 166, 14, 23, 0.1);
  bush(c, W * 0.5, HY + 150, 10, 41, 0.12);
  // West: a stand of pines and the signpost where the trail ends.
  const westPines: [number, number, number][] = [
    [W * 0.045, 340, 11],
    [W * 0.1, 420, 12],
    [W * 0.155, 300, 13],
    [W * 0.205, 250, 14],
  ];
  for (const [x, h] of westPines)
    if (clearOfCast(x)) pineShade(c, x, RT - 6, h);
  for (const [x, h, seed] of westPines)
    if (clearOfCast(x)) pineTree(c, x, RT - 6, h, seed);
  bush(c, W * 0.225, RT - 8, 26, 31);
  rock(c, W * 0.24, RT - 3, 24, 21);
  signpost(c, W * 0.262, RT - 2, 150);
  // East: the well and an old oak beside it, then pines.
  roundTreeShade(c, W * 0.79, RT - 18, 300);
  roundTree(c, W * 0.79, RT - 18, 300, 4);
  well(c, W * 0.735, RT - 6, 120);
  const eastPines: [number, number, number][] = [
    [W * 0.86, 380, 15],
    [W * 0.915, 320, 16],
    [W * 0.965, 400, 17],
  ];
  for (const [x, h] of eastPines) pineShade(c, x, RT - 6, h);
  for (const [x, h, seed] of eastPines) pineTree(c, x, RT - 6, h, seed);
  // Grass spilling over the road's edges, then the verge in front.
  tufts(c, RT - 12, RT + 8, 380, 9, 18);
  tufts(c, RB - 6, RB + 30, 900, 10, 22);
  tufts(c, RB + 20, H + 10, 900, 11, 34);
  verge(c);
}

export const VALE_PICTURES = {
  "vale-far": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: far },
  "vale-clouds": {
    w: W,
    h: Math.round(H * 0.5),
    scale: DEN_SCALE,
    paint: cottonClouds,
  },
  "vale-birds": { ...BIRDS_SIZE, paint: birds },
  "vale-mid": { w: W, h: H, scale: DEN_SCALE, paint: mid },
  "vale-near": { ...NEAR_SIZE, scale: DEN_SCALE, paint: nearTuft },
  "burst-near": { ...CLODS_SIZE, scale: DEN_SCALE, paint: clods },
  "vale-boulder": { ...BOULDER_SIZE, paint: boulder },
} satisfies Record<string, ScenePicture>;

/** Pictures made from another out of focus: its name, and the blur in px. */
export const SOFT_PICTURES = {
  "vale-far-soft": { from: "vale-far", blur: 14 },
  "vale-mid-soft": { from: "vale-mid", blur: 9 },
} satisfies Record<string, { from: keyof typeof VALE_PICTURES; blur: number }>;
