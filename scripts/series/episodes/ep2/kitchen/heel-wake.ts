/** Flour thrown up behind heels that plow through it. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { newCanvas } from "../../../engine/paint";
import { FLOUR_LYING } from "./flour";
import type { Place } from "./lens";
import { paintPuffs } from "./puffs";
import type { InRoom } from "./room";
import { CM, standing } from "./surfaces";

/** Seconds a puff lives, and how many are in the air at once. */
const LIVES = 0.7,
  COUNT = 13;
/** In shade below, so that white is told from the white it lies on. */
const TONES = { shade: "205,190,214", lit: "255,253,250", firm: 0.5 } as const;

/** How much of the bench its picture covers from the heels, in cm, and how
 *  finely. */
const ART = { x: -24, y: -46, w: 160, h: 56 } as const,
  DENSE = 6;

export function createHeelWake() {
  const puffs = paintPuffs(TONES, 57),
    luck = rng(58),
    thrown = Array.from({ length: COUNT }, (_, i) => ({
      ...{ puff: puffs[i % puffs.length], born: i / COUNT },
      ...{ high: 0.1 + 0.16 * luck(), wide: 0.75 + 0.5 * luck() },
      down: 5 * (luck() - 0.3),
    }));
  /** At the heels just now, dragged left: it is thrown up and stays behind.
   *  It stands in the room, so whoever is nearer us is before it. */
  return (heels: Place, t: number, speed: number): InRoom => {
    const { canvas, c } = newCanvas(ART.w * DENSE, ART.h * DENSE);
    c.scale(DENSE, DENSE);
    c.translate(-ART.x, -ART.y);
    for (const { puff, born, high, wide, down } of thrown) {
      const age = (((t / LIVES - born) % 1) + 1) % 1,
        x = age * LIVES * speed * CM,
        up = CM * high * Math.sin(Math.PI * Math.min(1, 0.12 + age)),
        r = CM * wide * (0.05 + 0.1 * age);
      // (It fades in at the heel, and out where it settles.)
      c.globalAlpha = Math.min(1, age * 8) * (1 - age) ** 0.8 * 0.95;
      c.drawImage(puff, x - r, down - up - r, 2 * r, 2 * r);
    }
    return {
      ...{ at: heels, shadow: [0, 0], lights: [] },
      surfaces: (lens) => [
        { ...standing(lens, { canvas, ...ART }, heels), spared: FLOUR_LYING },
      ],
    };
  };
}
export type HeelWake = ReturnType<typeof createHeelWake>;
