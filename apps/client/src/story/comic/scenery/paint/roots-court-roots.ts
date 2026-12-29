/** The root court's roots: the trunks, the ring round it, the Long Root's end. */
import { ROOTS } from "./roots-palette";
import { footShade } from "./roots-shadows";
import {
  drawLimbs,
  goesIn,
  limb,
  plantedRoot,
  rootlets,
  type Limb,
  type Point,
  type RootLook,
} from "./roots-wood";
import { WORLD, OFF, LEFT, TOP, RIGHT, FOOT } from "./roots-court-place";
import { bloom, rng, type Ctx } from "./brush";

/** A root as the court shows it: close up, so in short steps. */
const near = (points: readonly Point[], look: RootLook) =>
  limb(points, { step: 2.5, ...look });

/** A trunk from past the picture's top down to its foot at (x, foot). */
interface Trunk {
  x: number;
  foot: number;
  lean: number;
  thick: number;
  seed: number;
}
export const TRUNKS: readonly Trunk[] = [
  { x: 956, foot: 196, lean: 30, thick: 74, seed: 611 },
  { x: 1650, foot: 112, lean: -34, thick: 62, seed: 612 },
  { x: 2222, foot: 118, lean: 30, thick: 70, seed: 613 },
  { x: 2690, foot: 206, lean: -40, thick: 104, seed: 614 },
  { x: 780, foot: 260, lean: 26, thick: 118, seed: 615 },
  { x: 3040, foot: 420, lean: -30, thick: 168, seed: 616 },
  { x: 420, foot: 560, lean: 40, thick: 176, seed: 617 },
  { x: 3330, foot: 900, lean: 34, thick: 190, seed: 618 },
  { x: 250, foot: 1120, lean: -30, thick: 210, seed: 619 },
];
export function trunk(c: Ctx, { x, foot, lean, thick, seed }: Trunk) {
  const top = WORLD.y + OFF.y - 40,
    tall = foot - top;
  footShade(c, x, foot + 6, thick * 1.7, 0.8);
  const look: RootLook = {
    from: thick * 0.9,
    to: thick,
    flare: [0.3, 0.36],
    seed,
    moss: 0.4,
  };
  const points: Point[] = [
    [x - lean, top],
    [x + lean * 0.8, top + tall * 0.35],
    [x - lean * 0.5, top + tall * 0.7],
    [x, foot],
  ];
  rootlets(c, near(points, look).spine, 5, 80, seed);
  plantedRoot(c, points, look, { floor: true });
}

/**
 * The roots that ring the court, for its wall: each grows out of a trunk's
 * foot, forks, and goes under.
 */
const RING: readonly (readonly [readonly Point[], RootLook])[] = [
  // The far side, from the left and from the right, one over the other.
  [
    [
      [LEFT - 60, TOP + 4],
      [LEFT + 120, TOP - 34],
      [LEFT + 330, TOP - 22],
      [LEFT + 560, TOP - 50],
      [LEFT + 800, TOP - 26],
      [LEFT + 1010, TOP - 48],
      [LEFT + 1160, TOP - 30],
    ],
    { from: 74, to: 6, seed: 631, moss: 0.4, holds: 1.7 },
  ],
  [
    [
      [RIGHT + 86, TOP + 10],
      [RIGHT - 90, TOP - 26],
      [RIGHT - 300, TOP - 52],
      [RIGHT - 520, TOP - 22],
      [RIGHT - 730, TOP - 40],
      [RIGHT - 930, TOP - 16],
    ],
    { from: 80, to: 6, seed: 632, moss: 0.35, holds: 1.6 },
  ],
  // The right side, down from the same trunk; and up from the near one.
  [
    [
      [RIGHT + 90, TOP + 10],
      [RIGHT + 42, TOP + 150],
      [RIGHT + 74, TOP + 300],
      [RIGHT + 40, TOP + 450],
      [RIGHT + 62, TOP + 600],
      [RIGHT + 34, TOP + 700],
    ],
    { from: 68, to: 7, seed: 633, moss: 0.45, holds: 1.6 },
  ],
  [
    [
      [RIGHT + 640, TOP + 730],
      [RIGHT + 420, TOP + 800],
      [RIGHT + 190, TOP + 780],
      [RIGHT + 60, TOP + 700],
      [RIGHT + 82, TOP + 560],
      [RIGHT + 48, TOP + 470],
    ],
    { from: 86, to: 7, seed: 638, moss: 0.45, holds: 1.8 },
  ],
  // The left side, down to the Long Root and on past it.
  [
    [
      [LEFT - 50, TOP + 10],
      [LEFT - 84, TOP + 130],
      [LEFT - 46, TOP + 250],
      [LEFT - 78, TOP + 350],
      [LEFT - 60, TOP + 420],
    ],
    { from: 60, to: 20, seed: 634, moss: 0.4 },
  ],
  [
    [
      [LEFT - 170, TOP + 500],
      [LEFT - 60, TOP + 590],
      [LEFT - 78, TOP + 720],
      [LEFT - 34, TOP + 840],
      [LEFT + 40, TOP + 930],
      [LEFT + 180, TOP + 960],
    ],
    { from: 64, to: 7, seed: 635, moss: 0.45, holds: 1.7 },
  ],
  // The near side, in from the two near trunks.
  [
    [
      [LEFT - 730, TOP + 940],
      [LEFT - 440, TOP + 1000],
      [LEFT - 160, TOP + 962],
      [LEFT + 130, TOP + 950],
      [LEFT + 420, TOP + 976],
      [LEFT + 720, TOP + 944],
      [LEFT + 990, TOP + 968],
      [LEFT + 1180, TOP + 952],
    ],
    { from: 112, to: 7, seed: 636, moss: 0.5, holds: 1.5 },
  ],
  [
    [
      [RIGHT + 700, TOP + 740],
      [RIGHT + 420, TOP + 900],
      [RIGHT + 120, TOP + 962],
      [RIGHT - 180, TOP + 940],
      [RIGHT - 430, TOP + 966],
      [RIGHT - 660, TOP + 940],
      [RIGHT - 840, TOP + 958],
    ],
    { from: 108, to: 7, seed: 637, moss: 0.45, holds: 1.5 },
  ],
];
/** What leaves a lying root on its way: thinner ones, off and under. */
function forks({ spine, look }: Limb): Limb[] {
  const r = rng(look.seed * 11);
  const whole = spine[spine.length - 1].at;
  return Array.from({ length: Math.round(whole / 400) }, (_, i) => {
    const at = whole * ((i + 0.55 + r() * 0.5) / (whole / 400 + 0.6));
    const from = spine.find((s) => s.at >= at) ?? spine[spine.length - 1];
    const way = (i + look.seed) % 2 ? 1 : -1;
    // On along the root, and turning away from it.
    const on = { x: from.ny, y: -from.nx };
    const long = 210 + r() * 130,
      bow = (0.3 + r() * 0.16) * way;
    const step = (t: number, turn: number): Point => [
      from.x + (on.x * t + from.nx * turn) * long,
      from.y + (on.y * t + from.ny * turn) * long * 0.8,
    ];
    return near(
      [
        step(-0.15, 0),
        step(0.22, bow * 0.7),
        step(0.5, bow * 1.45),
        step(0.76, bow * 1.5),
        step(1, bow * 1.9),
      ],
      {
        from: from.r * 1.05,
        to: 2,
        seed: look.seed * 13 + i,
        moss: 0.3,
        grows: from.r * 2,
      },
    );
  });
}
export function ringOfRoots(c: Ctx) {
  const all = RING.map(([points, look], i) => {
    const main = near(points, look);
    return { i, main, forks: forks(main) };
  });
  for (const { main, forks } of all)
    for (const one of [...forks, main]) shadeUnder(c, one);
  for (const { i, main, forks } of all) {
    rootlets(c, main.spine, 7, 60, 641 + i);
    drawLimbs(c, [...forks, main]);
    for (const { spine } of [...forks, main]) {
      const tip = spine[spine.length - 1];
      goesIn(c, tip.x, tip.y + 1, 15);
    }
  }
}
/** The dark a lying root leaves along the ground on its near side. */
function shadeUnder(c: Ctx, { spine }: Limb) {
  for (let i = 0; i < spine.length; i += 10) {
    const { x, y, r } = spine[i];
    bloom(c, x, y + r * 0.75, r * 1.5, r * 0.9, ROOTS.earthDeep, 0.22);
  }
}

/**
 * The Long Root they walked down: in from the left, forking where it comes
 * onto the court. What stands there is solid (spire-court.ts SPIRE_STAIRS);
 * past it the forks lie flat enough to walk over.
 */
const LONG: { points: readonly Point[]; look: RootLook } = {
  points: [
    [LEFT - 760, TOP + 330],
    [LEFT - 540, TOP + 430],
    [LEFT - 320, TOP + 498],
    [LEFT - 120, TOP + 474],
    [LEFT + 60, TOP + 446],
    [LEFT + 170, TOP + 462],
    [LEFT + 256, TOP + 440],
    [LEFT + 340, TOP + 452],
  ],
  look: { from: 118, to: 4, seed: 651, moss: 0.3, worn: 1, holds: 4.5 },
};
const LONG_FORKS: readonly (readonly [readonly Point[], number])[] = [
  [
    [
      [LEFT - 80, TOP + 452],
      [LEFT + 40, TOP + 408],
      [LEFT + 130, TOP + 384],
      [LEFT + 210, TOP + 392],
      [LEFT + 268, TOP + 366],
    ],
    76,
  ],
  [
    [
      [LEFT - 90, TOP + 486],
      [LEFT + 30, TOP + 496],
      [LEFT + 120, TOP + 536],
      [LEFT + 196, TOP + 540],
      [LEFT + 262, TOP + 572],
    ],
    80,
  ],
];
export function longRoot(c: Ctx) {
  const long = near(LONG.points, LONG.look);
  const forked = LONG_FORKS.map(([points, from], i) =>
    near(points, { from, to: 3, seed: 652 + i, moss: 0.25, holds: 1.3 }),
  );
  const all = [...forked, long];
  for (const one of all) shadeUnder(c, one);
  drawLimbs(c, all);
  for (const { spine } of all) {
    const tip = spine[spine.length - 1];
    goesIn(c, tip.x - 2, tip.y + 2, 34);
  }
}

/** Thin roots that have crept in from the ring and gone under. */
const CREEPERS: readonly (readonly Point[])[] = [
  [
    [LEFT + 330, TOP - 20],
    [LEFT + 352, TOP + 54],
    [LEFT + 420, TOP + 92],
    [LEFT + 500, TOP + 100],
  ],
  [
    [RIGHT - 250, TOP - 16],
    [RIGHT - 262, TOP + 60],
    [RIGHT - 330, TOP + 104],
    [RIGHT - 372, TOP + 150],
  ],
  [
    [RIGHT + 30, TOP + 560],
    [RIGHT - 60, TOP + 590],
    [RIGHT - 130, TOP + 570],
    [RIGHT - 210, TOP + 596],
  ],
  [
    [LEFT + 452, FOOT + 66],
    [LEFT + 470, FOOT - 50],
    [LEFT + 540, FOOT - 82],
    [LEFT + 610, FOOT - 78],
  ],
  [
    [RIGHT - 414, FOOT + 66],
    [RIGHT - 440, FOOT - 44],
    [RIGHT - 380, FOOT - 92],
    [RIGHT - 300, FOOT - 104],
  ],
  [
    [LEFT - 20, TOP + 760],
    [LEFT + 60, TOP + 744],
    [LEFT + 120, TOP + 768],
    [LEFT + 190, TOP + 752],
  ],
];
export function creepers(c: Ctx) {
  CREEPERS.forEach((points, i) => {
    const one = near(points, {
      from: 26 - (i % 3) * 4,
      to: 2,
      seed: 661 + i,
      moss: 0.25,
    });
    shadeUnder(c, one);
    drawLimbs(c, [one]);
    const tip = one.spine[one.spine.length - 1];
    goesIn(c, tip.x, tip.y + 2, 16);
  });
}
