/** Flour thrown up behind heels that plow through it. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import type { Pen } from "./materials";
import { lands, type Lens, type Place } from "./lens";
import { paintPuffs } from "./puffs";

/** Seconds a puff lives, and how many are in the air at once. */
const LIVES = 0.7,
  COUNT = 13;
/** In shade below, so that white is told from the white it lies on. */
const TONES = { shade: "205,190,214", lit: "255,253,250", firm: 0.5 } as const;

export function createHeelWake() {
  const puffs = paintPuffs(TONES, 57),
    luck = rng(58),
    thrown = Array.from({ length: COUNT }, (_, i) => ({
      ...{ puff: puffs[i % puffs.length], born: i / COUNT },
      ...{ high: 0.1 + 0.16 * luck(), wide: 0.75 + 0.5 * luck() },
      ...{ aside: 0.16 * (luck() - 0.3) },
    }));
  /** At the heels just now, dragged left: it is thrown up and stays behind. */
  return (c: Pen, lens: Lens, heels: Place, t: number, speed: number) => {
    c.save();
    for (const { puff, born, high, wide, aside } of thrown) {
      const age = (((t / LIVES - born) % 1) + 1) % 1,
        at = {
          x: heels.x + age * LIVES * speed,
          y: heels.y + aside,
          up: heels.up + high * Math.sin(Math.PI * Math.min(1, 0.12 + age)),
        },
        { x, y, size } = lands(lens, at),
        r = size * wide * (0.05 + 0.1 * age);
      // (It fades in at the heel, and out where it settles.)
      c.globalAlpha = Math.min(1, age * 8) * (1 - age) ** 0.8 * 0.95;
      c.drawImage(puff, x - r, y - r, 2 * r, 2 * r);
    }
    c.restore();
  };
}
export type HeelWake = ReturnType<typeof createHeelWake>;
