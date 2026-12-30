/** A small cloud of flour knocked loose: off fur that is patted, or out of a
 *  drift somebody lands in. It swells, hangs and thins. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { ease } from "../../../engine/time";
import type { Pen } from "./materials";
import { lands, type Lens, type Place } from "./lens";
import { paintPuffs } from "./puffs";

const COUNT = 9;
/** In shade below, so that it is told from the white behind it. */
const TONES = { shade: "214,199,206", lit: "255,253,250", firm: 0.35 } as const;

export function createPoof() {
  const puffs = paintPuffs(TONES, 71),
    luck = rng(72),
    thrown = Array.from({ length: COUNT }, (_, i) => ({
      puff: puffs[i % puffs.length],
      way: -Math.PI * ((i + 0.2 + 0.6 * luck()) / COUNT),
      far: 0.6 + 0.5 * luck(),
      wide: 0.7 + 0.5 * luck(),
    }));
  /** `age` seconds after it, about `wide` units across, gone in `lasts`,
   *  as `thick` as that, 0 to 1. */
  return (
    c: Pen,
    lens: Lens,
    at: Place,
    age: number,
    { wide = 0.5, lasts = 0.9, thick = 0.85 } = {},
  ) => {
    if (age <= 0 || age >= lasts) return;
    const { x, y, size } = lands(lens, at),
      out = 1 - Math.exp((-age * 6) / lasts),
      half = (size * wide) / 2;
    c.save();
    c.globalAlpha = thick * ease(age, 0, 0.06) * (1 - ease(age, 0.2, lasts));
    for (const { puff, way, far, wide: own } of thrown) {
      const r = half * own * (0.25 + 0.4 * out);
      c.drawImage(
        puff,
        x + Math.cos(way) * far * out * half - r,
        y + Math.sin(way) * far * out * half * 0.7 - r,
        ...([2 * r, 2 * r] as const),
      );
    }
    c.restore();
  };
}
export type Poof = ReturnType<typeof createPoof>;
