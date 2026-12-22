/**
 * The Roots' pictures (docs/story-scenery.md; the finale), painted whole by
 * scripts/story-paint:
 *
 * - `roots-hall`: the cavern under the Raid Coliseum, opaque: the Spire's
 *   foot in the roots' grip, the Long Root winding down to the floor in the
 *   west, the Nest and the Old Garden in the east, the middle left clear
 *   for the cast (vale-frame.ts CAST).
 *
 * Its one light is never painted in: the comic draws it, and turns it down
 * and up (docs/story/finale.md, panels 4 to 18).
 */
import { FRAME } from "../vale-frame";
import { wallFoot, wallTop } from "../roots-frame";
import { bloom, type Ctx } from "./brush";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { ceiling, floor, footShade, wall } from "./roots-hall";
import {
  fern,
  hoofprints,
  nest,
  sittingStone,
  wateringCan,
} from "./roots-props";
import {
  beside,
  buriedArch,
  fallenBlock,
  held,
  spireFoot,
  type OldArch,
} from "./roots-stone";
import {
  drawLimbs,
  goesIn,
  limb,
  plantedRoot,
  root,
  rootlets,
  spineOf,
  type Point,
  type RootLook,
} from "./roots-wood";
import { tunnelMouth } from "./roots-tunnel-mouth";

const { w: W, h: H } = FRAME;

interface Fall {
  /** Where it leaves the roof and where it lands, parts of the width. */
  from: number;
  to: number;
  thick: number;
  seed: number;
  /** How far it bows on its way (px). */
  bow: number;
}
/** Roots far back, down the wall from roof to floor, paled into the dark. */
const FALLS: readonly Fall[] = [
  { from: 0.05, to: 0.062, thick: 46, seed: 401, bow: 26 },
  { from: 0.272, to: 0.279, thick: 24, seed: 402, bow: -30 },
  { from: 0.43, to: 0.418, thick: 26, seed: 403, bow: -14 },
  { from: 0.575, to: 0.583, thick: 22, seed: 404, bow: 12 },
  { from: 0.718, to: 0.706, thick: 50, seed: 405, bow: -34 },
  { from: 0.706, to: 0.722, thick: 26, seed: 406, bow: 36 },
  { from: 0.868, to: 0.876, thick: 58, seed: 407, bow: 22 },
];
function farRoots(c: Ctx) {
  for (const { from, to, thick, seed, bow } of FALLS) {
    const x0 = from * W,
      x1 = to * W;
    const y0 = wallTop(x0) - 18,
      y1 = wallFoot(x1) + 8;
    const points: Point[] = [
      [x0, y0],
      [x0 + bow, y0 + (y1 - y0) * 0.35],
      [x1 + bow * 0.5, y0 + (y1 - y0) * 0.7],
      [x1, y1],
    ];
    const look: RootLook = {
      from: thick,
      to: thick,
      flare: [0.4, 0.4],
      seed,
      far: 0.26,
      moss: 0.2,
    };
    rootlets(c, spineOf(points, look), 5, 70, seed, 0.26);
    plantedRoot(c, points, look, { roof: true, floor: true });
  }
}

/**
 * The Long Root: from the tunnel's mouth down along the wall, round, and out
 * onto the floor, thicker as it comes nearer. Wide enough to walk on.
 */
const LONG_ROOT: readonly Point[] = [
  [W * 0.099, 306],
  [W * 0.121, 342],
  [W * 0.157, 384],
  [W * 0.207, 424],
  [W * 0.237, 494],
  [W * 0.217, 566],
  [W * 0.186, 622],
  [W * 0.195, 694],
  [W * 0.247, 742],
  [W * 0.3, 770],
  [W * 0.345, 772],
];
/** It and what leaves it: along what, from and to what thickness, grown over. */
const LONG_LIMBS: readonly [readonly Point[], number, number, number?][] = [
  [LONG_ROOT, 92, 10, 260],
  [
    [
      [W * 0.235, 728],
      [W * 0.267, 770],
      [W * 0.294, 812],
      [W * 0.328, 834],
    ],
    54,
    3,
    60,
  ],
  [
    [
      [W * 0.213, 704],
      [W * 0.26, 716],
      [W * 0.296, 716],
      [W * 0.321, 728],
    ],
    40,
    3,
    70,
  ],
];
function longRoot(c: Ctx) {
  footShade(c, W * 0.24, 782, 430, 0.7);
  // Two thinner ones hold it up where it leaves the wall.
  for (const [at, from, foot, seed] of [
    [0.174, 400, 676, 541],
    [0.236, 470, 700, 542],
  ] as const)
    plantedRoot(
      c,
      [
        [at * W + 14, from],
        [at * W - 8, (from + foot) / 2],
        [at * W, foot],
      ],
      { from: 26, to: 30, seed },
      { floor: true },
    );
  // It runs out along the floor and goes in, a thinner one leaving it.
  const look = { seed: 501, moss: 0.3, worn: 1 };
  const [long, ...branches] = LONG_LIMBS.map(
    ([points, from, to, grows], i) => ({
      points,
      look: {
        ...look,
        from,
        to,
        grows,
        holds: i ? 1 : 4,
        seed: look.seed + i,
        worn: i ? 0 : 1,
      },
    }),
  );
  const limbs = [long, ...branches].map(({ points, look }) =>
    limb(points, look),
  );
  rootlets(c, limbs[0].spine, 14, 74, 511);
  drawLimbs(c, limbs);
  for (const { spine } of limbs) {
    const tip = spine[spine.length - 1];
    goesIn(c, tip.x + 6, tip.y + 3, 34);
  }
  // It comes out of the tunnel's dark.
  bloom(c, W * 0.1, 300, 76, 58, [22, 16, 20], 0.95);
}

/** The pillars at either side, thick as doors, nearest of all. */
function pillars(c: Ctx) {
  for (const [at, lean, seed] of [
    [0.018, 34, 601],
    [0.915, -30, 602],
    [0.985, 26, 603],
  ] as const) {
    const x = at * W,
      foot = 806 + (seed % 3) * 22;
    footShade(c, x, foot + 8, 260, 0.8);
    const points: Point[] = [
      [x - lean * 2, -30],
      [x + lean * 0.8, 180],
      [x - lean * 0.6, 420],
      [x + lean * 0.4, 640],
      [x, foot],
    ];
    const look: RootLook = {
      from: 150,
      to: 158,
      flare: [0.5, 0.35],
      seed,
      moss: 0.45,
    };
    rootlets(c, spineOf(points, look), 6, 110, seed);
    plantedRoot(c, points, look, { floor: true });
  }
}

/** Rootlets out of the roof, over everybody, in twos and threes. */
function roofRootlets(c: Ctx) {
  for (let i = 0; i < 34; i++) {
    const x = W * ((i - (i % 3) * 0.62 + 0.5) / 34) + ((i * 53) % 40) - 20;
    const long = 30 + ((i * 37) % 74);
    root(
      c,
      [
        [x, -6],
        [x + ((i % 5) - 2) * 6, long * 0.5],
        [x + ((i % 3) - 1) * 9, long],
      ],
      { from: 5 + (i % 4) * 2, to: 1, seed: 700 + i },
    );
  }
}

/** Three of the Coliseum's oldest arches: one whole, one broken, one deep in. */
const ARCHES: readonly OldArch[] = [
  { x: W * 0.35, w: 340, sunk: 0, filled: 0.4, slope: 1, seed: 1 },
  {
    x: W * 0.652,
    w: 310,
    sunk: 24,
    fallen: [5, 8],
    filled: 0.62,
    slope: -0.9,
    seed: 2,
  },
  { x: W * 0.812, w: 380, sunk: 150, filled: 0.3, slope: 0.5, seed: 3 },
];

function hall(c: Ctx) {
  ceiling(c);
  wall(c);
  for (const arch of ARCHES) buriedArch(c, arch);
  floor(c);
  farRoots(c);
  beside(c);
  held(c, () => spireFoot(c));
  fallenBlock(c, W * 0.668, 650, 66, 11);
  fallenBlock(c, W * 0.695, 668, 44, 15);
  tunnelMouth(c, W * 0.11, 292);
  longRoot(c);
  hoofprints(c, W * 0.717, 782, 312);
  nest(c, W * 0.717, 776, 340);
  sittingStone(c, W * 0.838, 744, 260);
  wateringCan(c, W * 0.793, 760, 112);
  fern(c, W * 0.884, 748, 100, 21);
  fern(c, W * 0.405, 636, 46, 22);
  pillars(c);
  roofRootlets(c);
}

export const ROOTS_SET = {
  id: "roots",
  pictures: {
    "roots-hall": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: hall },
  },
} satisfies ScenerySet;
