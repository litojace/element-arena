/**
 * What floats on Lily Marsh's ponds, once for both who need it: the court's
 * model (scripts/court-blender/tide_pools, through its layout) stands the pads
 * and lotuses there, and the live swell passes round them. All of it lies
 * toward the rim: the middle of a pond is left clear for what warns there.
 */
import type { Hazard } from "@arena/shared";
import type { Afloat } from "./pond-swell";

/** World px from a pond's middle, and how big it is (its radius). */
type Spot = readonly [dx: number, dy: number, size: number];
export interface PondLife {
  pads: readonly Spot[];
  /** Each sits on a pad of its own. */
  lotuses: readonly Spot[];
}

export const POND_LIFE: readonly PondLife[] = [
  {
    pads: [
      [-60, -46, 15],
      [-32, -68, 11],
      [54, -56, 14],
      [78, -20, 11],
      [-80, 8, 10],
      [-55, 48, 17],
      [-22, 72, 11],
      [66, 44, 12],
    ],
    lotuses: [
      [-55, 48, 11],
      [54, -56, 9],
    ],
  },
  {
    pads: [
      [-70, -34, 14],
      [-44, -64, 11],
      [28, -76, 12],
      [64, -46, 16],
      [80, 6, 11],
      [48, 60, 14],
      [16, 78, 10],
      [-72, 32, 15],
    ],
    lotuses: [
      [64, -46, 10],
      [-72, 32, 10],
    ],
  },
];

/** How much of a circle on the ground is seen of its depth. */
const FLAT = 0.65;

/** The room each thing on a pond takes: the swell passes round it. */
export function afloatOn(pool: Hazard, index: number): Afloat[] {
  const life = POND_LIFE[index % POND_LIFE.length]!;
  return [
    ...life.pads.map(([dx, dy, r]) => ({
      x: pool.x + dx,
      y: pool.y + dy,
      rx: r + 2.5,
      ry: r * FLAT + 3,
    })),
    ...life.lotuses.map(([dx, dy, r]) => ({
      x: pool.x + dx,
      y: pool.y + dy - r * 0.5,
      rx: r + 3,
      ry: r + 2,
    })),
  ];
}
