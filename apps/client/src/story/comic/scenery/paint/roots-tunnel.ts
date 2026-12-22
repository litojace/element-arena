/**
 * The end of Pangrove's tunnel (docs/story-scenery.md; the finale's panel
 * 3), painted whole by scripts/story-paint: roots as thick as doors, amber
 * in the wall, a heap of earth under the hole they came down by, and the
 * moss two old Echoes have sat on for a very long time. Lit from where the
 * live light stands, as the hall is (roots.ts).
 */
import { OLD_MOSS_SIZE, oldMoss } from "./old-moss";
import { OLD_SEATS } from "./roots-tunnel-seats";
import { FRAME } from "../vale-frame";
import { wallFoot } from "../roots-frame";
import { type Ctx } from "./brush";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { bedded, floor, wall, type Seam } from "./roots-hall";
import { freshHeap, mossBed, roofEdge, vault } from "./roots-burrow";
import { fern } from "./roots-props";
import { footShade, thrownShades, type Caster } from "./roots-shadows";
import { dug, type Dug } from "./roots-dug";
import {
  drawLimbs,
  limb,
  plantedRoot,
  root,
  rootlets,
  spineOf,
  type Point,
  type RootLook,
} from "./roots-wood";

const { w: W, h: H } = FRAME;

const SEAMS: readonly Seam[] = [
  [0.3, 0.12, 0.4, 14, false],
  [0.55, 0.5, 0.9, 13, false],
  [0.16, 0.66, 0.95, 9, false],
  [0.44, 0.575, 0.625, 6, true],
];
/** The big ones, by themselves in the wall between the two trunks. */
const AMBER: readonly (readonly [number, number, number])[] = [
  [0.648, 330, 46],
  [0.683, 372, 34],
  [0.627, 392, 24],
  [0.701, 322, 20],
];

/** The hole they came down by: it comes from above, out over its own heap. */
const CAME_DOWN: Dug = {
  x: W * 0.322,
  y: 424,
  rx: 158,
  ry: 148,
  back: [-0.2, -0.38],
  seed: 851,
};
/** The way on, to the Long Root: high enough to walk through. */
const WAY_ON: Dug = {
  x: W * 0.856,
  y: 508,
  rx: 128,
  ry: 190,
  back: [0.2, 0.1],
  foot: wallFoot(W * 0.856) + 10,
  seed: 857,
};

/** The two trunks they sit between, thick as doors: across, foot, lean. */
const TRUNKS = [
  { x: 0.562, foot: 640, lean: 40, thick: 178, seed: 811 },
  { x: 0.782, foot: 652, lean: -46, thick: 206, seed: 812 },
] as const;
function trunk(
  c: Ctx,
  { x, foot, lean, thick, seed }: (typeof TRUNKS)[number],
) {
  const at = x * W;
  const points: Point[] = [
    [at + lean * 1.7, 60],
    [at + lean * 0.9, 250],
    [at - lean * 0.3, 440],
    [at, foot],
  ];
  const look: RootLook = {
    from: thick * 0.86,
    to: thick,
    flare: [0.4, 0.36],
    seed,
    moss: 0.4,
  };
  rootlets(c, spineOf(points, look), 7, 120, seed);
  plantedRoot(c, points, look, { floor: true });
}

/** Two more that hold the roof up along its edge, from floor to floor. */
const RIBS: readonly (readonly [readonly Point[], RootLook])[] = [
  [
    [
      [W * 0.012, 1010],
      [W * 0.058, 660],
      [W * 0.1, 430],
      [W * 0.19, 276],
      [W * 0.33, 184],
      [W * 0.47, 148],
      [W * 0.58, 150],
      [W * 0.65, 116],
    ],
    { from: 190, to: 6, seed: 821, moss: 0.5, holds: 1.7 },
  ],
  [
    [
      [W * 1.012, 1010],
      [W * 0.968, 660],
      [W * 0.925, 430],
      [W * 0.84, 262],
      [W * 0.71, 172],
      [W * 0.58, 176],
      [W * 0.49, 186],
      [W * 0.44, 168],
    ],
    { from: 210, to: 6, seed: 823, moss: 0.4, holds: 1.7 },
  ],
];
function ribs(c: Ctx) {
  const limbs = RIBS.map(([points, look]) => limb(points, look));
  for (const [i, { spine }] of limbs.entries())
    rootlets(c, spine, 16, 120, 831 + i);
  drawLimbs(c, limbs);
}

/** Thin ones out of the roof's edge. */
function fringe(c: Ctx) {
  for (let i = 0; i < 30; i++) {
    const x = W * (0.12 + (0.76 * (i + ((i * 37) % 10) / 14)) / 30);
    const y = roofEdge(x) - 14,
      long = 34 + ((i * 41) % 84);
    root(
      c,
      [
        [x, y],
        [x + ((i % 5) - 2) * 7, y + long * 0.5],
        [x + ((i % 3) - 1) * 11, y + long],
      ],
      { from: 5 + (i % 4) * 2, to: 1, seed: 840 + i },
    );
  }
}

/** The roof in front of all of it: earth, stones in it, and the roots. */
function overhead(c: Ctx) {
  vault(c);
  ROOF_STONES.forEach(([x, y, s], i) =>
    bedded(c, x * W, y, s, 71 + i, i === 3 || i === 4),
  );
  fringe(c);
  ribs(c);
}
const ROOF_STONES: readonly (readonly [number, number, number])[] = [
  [0.272, 96, 24],
  [0.293, 74, 14],
  [0.41, 60, 18],
  [0.532, 72, 22],
  [0.55, 50, 13],
  [0.7, 62, 26],
  [0.724, 88, 13],
  [0.85, 104, 22],
];

const BED = { x: 0.673 * W, y: 706, w: 560, h: 92 };

interface Standing {
  shade: readonly [x: number, y: number, rx: number, a?: number];
  paint(c: Ctx): void;
  throws: readonly Caster[];
}
const at = (x: number, y: number, wide: number, tall: number): Caster => ({
  foot: [[x, y]],
  wide,
  tall,
});
/** All that stands in it, back to front. */
const STANDING: readonly Standing[] = [
  ...TRUNKS.map((t): Standing => ({
    shade: [t.x * W, t.foot + 6, t.thick * 1.3, 0.75],
    paint: (c) => trunk(c, t),
    throws: [at(t.x * W, t.foot, t.thick, 460)],
  })),
  {
    shade: [W * 0.33, 676, 330, 0.7],
    paint: (c) => freshHeap(c, W * 0.33, 676, 620, 212),
    throws: [at(W * 0.33, 672, 520, 130)],
  },
  {
    shade: [BED.x, BED.y, 10, 0],
    paint: (c) => mossBed(c, BED.x, BED.y, BED.w, BED.h, OLD_SEATS),
    throws: [],
  },
  ...(
    [
      [0.592, 690, 92, 25],
      [0.752, 700, 108, 26],
      [0.44, 634, 52, 27],
    ] as const
  ).map(([x, y, s, seed]): Standing => ({
    shade: [x * W, y, s * 0.5],
    paint: (c) => fern(c, x * W, y, s, seed),
    throws: [at(x * W, y, s * 0.56, s * 0.8)],
  })),
];

function tunnel(c: Ctx) {
  wall(c, SEAMS);
  AMBER.forEach(([x, y, s], i) => bedded(c, x * W, y, s, 61 + i, true));
  dug(c, CAME_DOWN);
  floor(c);
  dug(c, WAY_ON);
  for (const { shade, paint } of STANDING) {
    footShade(c, ...shade);
    paint(c);
  }
  overhead(c);
}

/** The shadows on the floor, and nowhere on what throws them. */
function shade(c: Ctx) {
  thrownShades(
    c,
    STANDING.flatMap((s) => s.throws),
  );
  c.globalCompositeOperation = "destination-out";
  for (const { paint } of STANDING) paint(c);
  overhead(c);
  c.globalCompositeOperation = "source-over";
}

export const ROOTS_TUNNEL_SET = {
  id: "roots-tunnel",
  pictures: {
    "roots-tunnel": {
      w: W,
      h: H,
      opaque: true,
      scale: DEN_SCALE,
      paint: tunnel,
    },
    "roots-tunnel-shade": { w: W, h: H, scale: DEN_SCALE / 2, paint: shade },
    "old-moss-shoulder": { ...OLD_MOSS_SIZE, paint: oldMoss("shoulder") },
    "old-moss-crown": { ...OLD_MOSS_SIZE, paint: oldMoss("crown") },
  },
} satisfies ScenerySet;
