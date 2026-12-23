/**
 * Every root of the finale's hall, as lines in the trail's units: what the
 * hall paints (hall.ts, spire.ts) and what the notes' light runs along once
 * First Tussle is won (veins.ts). One table, so the light never leaves the
 * wood.
 */
import type { RootLook } from "../../../../comic/scenery/paint/roots-wood";
import { inUnits, stopX, OPENS } from "./place";
import { roofAt, type P } from "./rim";

export interface HallRoot {
  points: readonly P[];
  /** How thick it is at its start and its end. */
  from: number;
  to: number;
  look: Omit<RootLook, "from" | "to">;
  /** Whether it spreads into the roof, and into the floor. */
  grows: { roof?: boolean; floor?: boolean };
  /** Whose light it carries: the notes' places, DO 0 to TI 6; 7 the eighth. */
  notes: readonly number[];
  /** Its light goes on over the floor from its foot (runnels.ts). Without,
   *  it dies away in the wood before that. */
  feeds?: true;
}

const SWELLS = [0.4, 0.4] as const;

/** One that comes straight down from the roof to the floor. */
const column = (
  top: P,
  foot: P,
  thick: number,
  seed: number,
  notes: readonly number[],
  far = 0.12,
  feeds?: true,
): HallRoot => {
  const bow = seed % 2 ? 20 : -20;
  return {
    points: [
      top,
      [top[0] + bow, top[1] + (foot[1] - top[1]) * 0.35],
      [foot[0] + bow * 0.5, top[1] + (foot[1] - top[1]) * 0.7],
      foot,
    ],
    from: thick,
    to: thick,
    look: { seed, far, moss: 0.25, flare: SWELLS },
    grows: { roof: true, floor: true },
    notes,
    feeds,
  };
};

/** By the hall's far wall, from the roof to its foot. */
export const COLUMNS: readonly HallRoot[] = [
  column([2000, -8], [1980, 402], 26, 1601, [], 0.2),
  column([2446, 44], [2430, 402], 42, 1603, [2], 0.12, true),
  column([2478, 40], [2478, 396], 20, 1604, [2], 0.2),
  column([2816, 50], [2826, 398], 46, 1605, [3], 0.12, true),
  column([2858, 48], [2868, 392], 22, 1606, [4], 0.2),
  // Past the stair: too far from the paved floor for the notes' light, which
  // would stop short at their feet.
  column([3700, 34], [3712, 408], 54, 1607, []),
  column([3748, 30], [3742, 402], 24, 1608, [], 0.2),
  column([4050, 10], [4060, 424], 60, 1609, []),
  column([4240, -6], [4226, 430], 34, 1610, [], 0.2),
];

/** The Long Root: out of the tunnel's roof, down through the hall and onto
 *  the paved floor's far rim; a thinner one leaves it. */
export const LONG_ROOT: readonly HallRoot[] = [
  {
    points: [
      [1846, 90],
      [1880, 176],
      [1928, 226],
      [1986, 262],
      [2036, 308],
      [2058, 364],
      [2066, 420],
      [2078, 458],
      [2108, 484],
    ],
    from: 76,
    to: 9,
    look: { seed: 501, moss: 0.35, worn: 1, holds: 3 },
    grows: {},
    notes: [1],
    feeds: true,
  },
  {
    points: [
      [2046, 328],
      [2020, 384],
      [1984, 424],
      [1922, 462],
    ],
    from: 32,
    to: 5,
    look: { seed: 502, moss: 0.3, grows: 60 },
    grows: {},
    notes: [0],
    feeds: true,
  },
];

/** A root thick as a door, up past the roof's edge on both its sides: it
 *  never ends in the air. */
function trunk(
  x: number,
  foot: number,
  lean: number,
  thick: number,
  seed: number,
  notes: readonly number[],
): HallRoot {
  const reach = lean * 1.6;
  const top =
    Math.min(
      ...[-1, 0, 1].map((side) => roofAt(x + reach + (side * thick) / 2)),
    ) - 40;
  return {
    points: [
      [x + reach, top],
      [x + lean * 0.8, foot + (top - foot) * 0.62],
      [x - lean * 0.4, foot + (top - foot) * 0.28],
      [x, foot],
    ],
    from: thick * 0.88,
    to: thick,
    look: { seed, moss: 0.4, flare: [0.4, 0.3] },
    grows: { floor: true },
    notes,
    feeds: true,
  };
}
/** Either side of the tunnel's end: where it opens is between the second
 *  and the Long Root. */
export const TRUNKS: readonly HallRoot[] = [
  trunk(stopX(2) - 158, 440, -18, 62, 811, []),
  trunk(OPENS - 4, 478, 26, 92, 812, [6]),
];

const S = stopX(5);
/** What grips the Spire's foot: out of the broken roof, down its sides, knit
 *  together under its blunt end, and spread to the floor: it stands on them. */
export const GRIPS: readonly HallRoot[] = [
  // Behind the two that cross.
  {
    points: [
      [S - 22, 306],
      [S + 2, 330],
      [S - 14, 362],
      [S - 6, 398],
      [S - 26, 440],
    ],
    from: 20,
    to: 26,
    look: { seed: 823, moss: 0.3, grows: 40, flare: [0, 0.4] },
    grows: { floor: true },
    notes: [7],
  },
  {
    points: [
      [S - 296, -30],
      [S - 226, -2],
      [S - 172, 44],
      [S - 142, 110],
      [S - 102, 190],
      [S - 76, 256],
      [S - 28, 302],
      [S + 26, 336],
      [S + 44, 378],
      [S + 84, 424],
    ],
    from: 34,
    to: 26,
    look: { seed: 821, moss: 0.35, flare: [0, 0.3] },
    grows: { floor: true },
    notes: [7, 6],
  },
  {
    points: [
      [S + 286, -30],
      [S + 214, 6],
      [S + 160, 72],
      [S + 126, 148],
      [S + 96, 214],
      [S + 70, 270],
      [S + 20, 306],
      [S - 38, 334],
      [S - 72, 374],
      [S - 132, 426],
    ],
    from: 30,
    to: 25,
    look: { seed: 822, moss: 0.3, flare: [0, 0.3] },
    grows: { floor: true },
    notes: [7, 1],
  },
];

/** Its look in the rooms' own units, as the comic's root painters take it. */
export const lookOf = ({ from, to, look }: HallRoot): RootLook => ({
  ...look,
  from: inUnits(from),
  to: inUnits(to),
});
