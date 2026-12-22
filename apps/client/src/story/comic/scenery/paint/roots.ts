/**
 * The Roots' pictures (docs/story-scenery.md; the finale), painted whole by
 * scripts/story-paint:
 *
 * - `roots-hall`: the cavern under the Raid Coliseum, opaque: the Spire's
 *   foot in the roots' grip, the Long Root winding down to the floor in the
 *   west, the Nest and the Old Garden in the east, the middle left clear
 *   for the cast (vale-frame.ts CAST);
 * - `roots-shade`: the shadows its light throws, laid over it, as strong as
 *   the light burns.
 *
 * Its one light is never painted in: the comic draws it, and turns it down
 * and up (docs/story/finale.md, panels 4 to 18).
 */
import { FRAME } from "../vale-frame";
import { wallFoot, wallTop } from "../roots-frame";
import { bloom, type Ctx } from "./brush";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { ceiling, floor, wall } from "./roots-hall";
import { hoofprints, nest } from "./roots-nest";
import { fern, sittingStone, wateringCan } from "./roots-props";
import { footShade, thrownShades, type Caster } from "./roots-shadows";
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

/** A pillar of root, thick as a door, from past the roof down to `foot`. */
function pillar(c: Ctx, x: number, foot: number, lean: number, seed: number) {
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

/** Something on the floor: the dark at its foot, itself, the shadow it throws. */
interface Standing {
  /** footShade's: where, how wide, how strong. */
  shade: readonly [x: number, y: number, rx: number, a?: number];
  paint(c: Ctx): void;
  throws: readonly Caster[];
}
const at = (x: number, y: number, wide: number, tall: number): Caster => ({
  foot: [[x, y]],
  wide,
  tall,
});
const lying = (foot: readonly Point[], tall: number): Caster => ({
  foot,
  wide: 0,
  tall,
});

/** All that stands in the hall, back to front. */
const STANDING: readonly Standing[] = [
  ...(
    [
      [0.668, 650, 66, 11],
      [0.695, 668, 44, 15],
    ] as const
  ).map(([along, y, s, seed]): Standing => ({
    shade: [along * W + s * 0.12, y + 3, s * 0.95, 0.65],
    paint: (c) => fallenBlock(c, along * W, y, s, seed),
    throws: [at(along * W, y, s, s * 0.6)],
  })),
  {
    shade: [W * 0.24, 782, 430, 0.7],
    paint: longRoot,
    // Its part along the floor, and what leaves it.
    throws: [
      lying(LONG_ROOT.slice(7), 62),
      lying(LONG_LIMBS[1][0], 40),
      lying(LONG_LIMBS[2][0], 30),
    ],
  },
  {
    shade: [W * 0.717, 792, 215, 0.75],
    paint: (c) => nest(c, W * 0.717, 776, 340),
    throws: [at(W * 0.717, 782, 316, 40)],
  },
  {
    shade: [W * 0.838, 748, 165, 0.75],
    paint: (c) => sittingStone(c, W * 0.838, 750, 260),
    throws: [at(W * 0.838, 742, 250, 84)],
  },
  {
    shade: [W * 0.793, 762, 95, 0.65],
    paint: (c) => wateringCan(c, W * 0.793, 760, 112),
    throws: [at(W * 0.793, 760, 84, 112)],
  },
  {
    shade: [W * 0.884, 748, 50],
    paint: (c) => fern(c, W * 0.884, 748, 100, 21),
    throws: [at(W * 0.884, 748, 56, 80)],
  },
  {
    shade: [W * 0.405, 636, 23],
    paint: (c) => fern(c, W * 0.405, 636, 46, 22),
    throws: [at(W * 0.405, 636, 26, 36)],
  },
  ...(
    [
      [0.018, 828, 34, 601],
      [0.915, 850, -30, 602],
      [0.985, 806, 26, 603],
    ] as const
  ).map(([along, foot, lean, seed]): Standing => ({
    shade: [along * W, foot + 8, 260, 0.8],
    paint: (c) => pillar(c, along * W, foot, lean, seed),
    throws: [at(along * W, foot, 200, 800)],
  })),
];

function hall(c: Ctx) {
  ceiling(c);
  wall(c);
  for (const arch of ARCHES) buriedArch(c, arch);
  floor(c);
  farRoots(c);
  beside(c);
  held(c, () => spireFoot(c));
  tunnelMouth(c, W * 0.11, 292);
  hoofprints(c, W * 0.717, 782, 312);
  for (const { shade, paint } of STANDING) {
    footShade(c, ...shade);
    paint(c);
  }
  roofRootlets(c);
}

/** The shadows on the floor, and nowhere on what throws them. */
function shade(c: Ctx) {
  thrownShades(
    c,
    STANDING.flatMap((s) => s.throws),
  );
  c.globalCompositeOperation = "destination-out";
  for (const { paint } of STANDING) paint(c);
  c.globalCompositeOperation = "source-over";
}

export const ROOTS_SET = {
  id: "roots",
  pictures: {
    "roots-hall": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: hall },
    // Soft: half the hall's pixels a unit look the same.
    "roots-shade": { w: W, h: H, scale: DEN_SCALE / 2, paint: shade },
  },
} satisfies ScenerySet;
