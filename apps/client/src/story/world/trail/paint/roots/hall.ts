/**
 * The hall under the Coliseum, on the trail: its slabs overhead, the round
 * wall with the oldest arches in it, roots from roof to floor, the Long Root
 * down to the paved floor, and the Spire's foot over the last stop, held by
 * one root. The comic's own painters (roots-stone.ts, roots-hall.ts) in
 * their frame; what the comic's hall shows only at the end (the nest, the
 * old garden) isn't here (docs/story-trail.md).
 */
import { bloom, trace, type Ctx } from "../../../../comic/scenery/paint/brush";
import { wallFoot, wallTop } from "../../../../comic/scenery/roots-frame";
import {
  ceiling,
  wall,
  type Seam,
} from "../../../../comic/scenery/paint/roots-hall";
import {
  beside,
  buriedArch,
  fallenBlock,
  held,
  spireFoot,
  type OldArch,
} from "../../../../comic/scenery/paint/roots-stone";
import { footShade } from "../../../../comic/scenery/paint/roots-shadows";
import {
  drawLimbs,
  goesIn,
  limb,
  plantedRoot,
  rootlets,
  spineOf,
  type Point,
  type RootLook,
} from "../../../../comic/scenery/paint/roots-wood";
import { TRAIL_H } from "../trail-frame";
import { OPENS, inHall } from "./place";

const SEAMS: readonly Seam[] = [
  [0.7, 0.12, 0.3, 11, false],
  [0.42, 0.24, 0.5, 13, false],
  [0.62, 0.45, 0.74, 14, false],
  [0.28, 0.68, 0.95, 13, false],
  [0.5, 0.36, 0.41, 5, true],
  [0.36, 0.72, 0.77, 6, true],
];

/** The Coliseum's oldest arches: whole, broken, deep in the earth. */
const ARCHES: readonly OldArch[] = [
  { x: 872, w: 330, sunk: 0, filled: 0.4, slope: 1, seed: 1 },
  { x: 1290, w: 300, sunk: 96, filled: 0.34, slope: -0.6, seed: 3 },
  {
    x: 2350,
    w: 320,
    sunk: 18,
    fallen: [5, 8],
    filled: 0.62,
    slope: -0.9,
    seed: 2,
  },
  { x: 2920, w: 340, sunk: 40, filled: 0.44, slope: 0.6, seed: 4 },
];

/** Roots far back, from the roof to the wall's foot: across, how thick. */
const FALLS: readonly (readonly [from: number, to: number, thick: number])[] = [
  [1070, 1084, 40],
  [1110, 1096, 22],
  [2094, 2084, 26],
  [2590, 2604, 54],
  [2636, 2620, 26],
  [3190, 3204, 58],
  [3400, 3384, 30],
];

function farRoots(c: Ctx) {
  FALLS.forEach(([from, to, thick], i) => {
    const y0 = wallTop(from) - 18,
      y1 = wallFoot(to) + 8;
    const bow = i % 2 ? 24 : -26;
    const points: Point[] = [
      [from, y0],
      [from + bow, y0 + (y1 - y0) * 0.35],
      [to + bow * 0.5, y0 + (y1 - y0) * 0.7],
      [to, y1],
    ];
    const look: RootLook = {
      from: thick,
      to: thick,
      flare: [0.4, 0.4],
      seed: 1601 + i,
      far: 0.2,
      moss: 0.2,
    };
    rootlets(c, spineOf(points, look), 5, 70, 1601 + i, 0.2);
    plantedRoot(c, points, look, { roof: true, floor: true });
  });
}

/** Everything of the hall behind its floor. */
export function hallBack(c: Ctx) {
  c.save();
  c.beginPath();
  c.rect(OPENS, 0, 9999, TRAIL_H);
  c.clip();
  inHall(c, (own) => {
    ceiling(own);
    wall(own, SEAMS);
    for (const arch of ARCHES) buriedArch(own, arch);
  });
  c.restore();
}

/**
 * The Long Root: out of the tunnel's roof, down along the wall and onto the
 * paved floor's rim, a thinner one leaving it. In the hall's frame.
 */
const LONG_ROOT: readonly Point[] = [
  [330, 196],
  [372, 300],
  [430, 372],
  [520, 420],
  [600, 470],
  [640, 548],
  [690, 612],
  [780, 640],
  [858, 642],
];
const LEAVES: readonly Point[] = [
  [606, 480],
  [588, 566],
  [560, 624],
  [508, 662],
];
function longRoot(c: Ctx) {
  footShade(c, 720, 640, 220, 0.7);
  footShade(c, 520, 668, 90, 0.6);
  const limbs = [
    limb(LONG_ROOT, {
      from: 92,
      to: 9,
      seed: 501,
      moss: 0.35,
      worn: 1,
      holds: 3,
    }),
    limb(LEAVES, { from: 40, to: 5, seed: 502, moss: 0.3, grows: 60 }),
  ];
  rootlets(c, limbs[0].spine, 11, 66, 511);
  drawLimbs(c, limbs);
  for (const { spine } of limbs) {
    const tip = spine[spine.length - 1];
    goesIn(c, tip.x + 4, tip.y + 3, 26);
  }
}

/** What stands on the floor by the wall, and what comes down to it. */
export function hallRoots(c: Ctx) {
  inHall(c, (own) => {
    farRoots(own);
    beside(own);
    held(own, () => spireFoot(own));
    for (const [x, y, s, seed] of [
      [2396, 640, 60, 11],
      [2470, 652, 40, 15],
    ] as const) {
      footShade(own, x + s * 0.1, y + 3, s * 0.95, 0.65);
      fallenBlock(own, x, y, s, seed);
    }
    longRoot(own);
  });
}

/** Where the night comes in through the roof, and falls on the stones. */
const CRACKS = [
  { x: 1974, wide: 16, lands: 2050, spread: 88, to: 560 },
  { x: 2120, wide: 9, lands: 2176, spread: 56, to: 540 },
] as const;
/** The light from the cracks: thin, soft, only what a night sky gives. */
export function crackLight(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "screen";
  c.filter = `blur(${5 * c.getTransform().a}px)`;
  for (const { x, wide, lands, spread, to } of CRACKS) {
    const g = c.createLinearGradient(0, 0, 0, to);
    g.addColorStop(0, "rgba(176,190,236,0.34)");
    g.addColorStop(0.6, "rgba(150,166,220,0.15)");
    g.addColorStop(1, "rgba(150,166,220,0)");
    trace(c, [
      [x - wide / 2, -6],
      [x + wide / 2, -6],
      [lands + spread / 2, to],
      [lands - spread / 2, to],
    ]);
    c.fillStyle = g;
    c.fill();
    bloom(c, lands, to - 4, spread * 0.8, spread * 0.24, [150, 166, 220], 0.24);
  }
  c.restore();
}
