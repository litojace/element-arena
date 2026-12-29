/** What a blast pushes before it over a floured floor: one low rolling skirt,
 *  high in some places and thin in others. It stands in the room, so whoever is
 *  nearer us is before it. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { clamp, ease } from "../../../engine/time";
import { newCanvas } from "../../../engine/paint";
import { BENCH } from "../kitchen-map";
import { FLOUR_LYING } from "./flour";
import { paintPuffs } from "./puffs";
import type { InRoom } from "./room";
import { CM, facingDoor } from "./surfaces";

const TONES = { shade: "205,190,214", lit: "255,253,250", firm: 0.3 } as const;
/** It runs along the floor before the bench, so far toward us; in units. */
const REACHES = { back: BENCH.front - 0.1, front: 4.3, tall: 0.7 } as const,
  WIDE = (REACHES.front - REACHES.back) * CM,
  TALL = REACHES.tall * CM,
  DENSE = 5,
  COUNT = 46;
/** How high it is so far along, 0 to 1: two uneven swells. */
const swell = (k: number) =>
  (0.34 + 0.4 * Math.sin(k * 7.3 + 0.9) ** 2 + 0.26 * Math.sin(k * 17 + 2)) *
  // (It thins out at both its ends.)
  clamp(Math.min((k - 0.08) * 5, (0.92 - k) * 4));

export interface SkirtLook {
  /** Times as high as it can be, and how thick, 0 to 1. */
  high?: number;
  thick?: number;
  /** Seconds until nothing of it is left. */
  lasts?: number;
}
export function createFlourSkirt() {
  const puffs = paintPuffs(TONES, 83),
    luck = rng(84),
    rolls = Array.from({ length: COUNT }, (_, i) => {
      const along = 0.1 + (0.8 * (i + luck())) / COUNT;
      return {
        ...{ along, puff: puffs[i % puffs.length] },
        ...{ high: swell(along) * (0.25 + 0.75 * luck()), wide: luck() },
        ...{ turns: 1 + 1.6 * luck(), late: 0.1 * luck() },
      };
    })
      // (The high ones behind, the low ones over their feet.)
      .sort((a, b) => b.high - a.high);
  /** Its front at `x`, `age` seconds after it was pushed. */
  return (
    x: number,
    age: number,
    { high = 1, thick = 0.9, lasts = 1.3 }: SkirtLook = {},
  ): InRoom[] => {
    if (age <= 0 || age >= lasts) return [];
    const { canvas, c } = newCanvas(WIDE * DENSE, TALL * DENSE);
    c.scale(DENSE, DENSE);
    for (const it of rolls) {
      const own = Math.max(0, age - it.late),
        up = ease(own, 0, 0.3) * (1 - 0.55 * ease(own, 0.4, lasts)),
        r = high * up * TALL * (0.12 + 0.24 * it.high + 0.1 * it.wide),
        // (Low, it lies wide: a sheet of it, never a row of beads.)
        long = Math.max(1.25 * r, TALL * (0.13 + 0.12 * it.wide));
      c.save();
      c.globalAlpha = thick * ease(own, 0, 0.1) * (1 - ease(age, 0.35, lasts));
      c.translate(
        it.along * WIDE,
        TALL - r * 0.6 - high * up * it.high * TALL * 0.42,
      );
      // (Slowly over, as it rolls on.)
      c.rotate((0.5 * r * Math.sin(it.turns * age + it.along * 9)) / long);
      c.drawImage(it.puff, -long, -r, 2 * long, 2 * r);
      c.restore();
    }
    const { back, front, tall } = REACHES;
    return [
      {
        ...{ at: { x, y: front, up: 0 }, shadow: [0, 0], lights: [] },
        surfaces: () => [
          {
            ...{ art: canvas, moves: true, spared: FLOUR_LYING },
            corners: facingDoor(x, [back, front], [-0.03, tall - 0.03]),
          },
        ],
      },
    ];
  };
}
export type FlourSkirt = ReturnType<typeof createFlourSkirt>;
