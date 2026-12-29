/** The chimney lets go of one round puff of flour: it leans with the wind and
 *  comes down over the roof as fine white dust. In the street's own units. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Light } from "../../../engine/light";
import { ease } from "../../../engine/time";
import type { Pen } from "../kitchen/materials";
import { paintPuffs } from "../kitchen/puffs";
import { CHIMNEY } from "./front";

const TONES = { shade: "206,192,206", lit: "255,253,248", firm: 0.5 } as const;
/** The mouth it comes out of. */
const MOUTH = { x: CHIMNEY.x + CHIMNEY.w / 2, y: CHIMNEY.y - 9 } as const;
const ROUND = 40,
  BILLOWS = 11,
  GRAINS = 150;
/** So far the wind has carried what left the chimney `age` seconds ago. */
const carried = (age: number) => 84 * age ** 1.7;

/** Flour is white even at night: it takes what light there is. */
export const flourLight = (age: number): Light => ({
  ...{ x: MOUTH.x - carried(Math.max(0, age)), y: MOUTH.y - 45, reach: 80 },
  color: [0.4, 0.38, 0.3],
  power: ease(age, 0, 0.1) * (1 - ease(age, 0.8, 1.3)),
});

export function createHiccup() {
  const puffs = paintPuffs(TONES, 43),
    luck = rng(44),
    billows = Array.from({ length: BILLOWS }, (_, i) => ({
      puff: puffs[i % puffs.length],
      way: (2 * Math.PI * (i + 0.5 * luck())) / BILLOWS,
      far: 0.42 + 0.16 * luck(),
      wide: 0.5 + 0.2 * luck(),
    })).concat({ puff: puffs[0], way: 0, far: 0, wide: 0.92 }),
    grains = Array.from({ length: GRAINS }, () => ({
      ...{ x: luck() * 2 - 1, y: luck(), size: 0.7 + luck() * 1.1 },
      ...{ falls: 90 + 90 * luck(), leaves: 0.15 + 0.4 * luck() },
    }));
  /** `age` seconds after the hiccup. */
  return (c: Pen, age: number) => {
    if (age <= 0) return;
    const out = 1 - Math.exp(-age * 11),
      r = ROUND * (0.3 + 0.7 * out) * (1 + 0.35 * age),
      sinks = 74 * Math.max(0, age - 0.3) ** 1.7,
      at = {
        x: MOUTH.x - carried(age),
        y: MOUTH.y + r - 2.35 * ROUND * out + sinks,
      };
    c.save();
    // It comes from inside: what is still in the chimney is behind its wall.
    c.beginPath();
    c.rect(0, 0, 2 * MOUTH.x, 2 * MOUTH.y);
    c.rect(CHIMNEY.x - 5, MOUTH.y, CHIMNEY.w + 10, CHIMNEY.h);
    c.clip("evenodd");
    c.globalAlpha = 0.95 * (1 - ease(age, 0.4, 1.15));
    // (Later it is wider than tall, and hangs back at the top.)
    const wide = 1 + 0.5 * ease(age, 0.25, 1.1);
    for (const { puff, way, far, wide: own } of billows) {
      const half = r * own,
        up = Math.sin(way) * far * r;
      c.drawImage(
        puff,
        at.x + Math.cos(way) * far * r * wide - half - up * 0.5 * (wide - 1),
        at.y + up - half,
        ...([2 * half, 2 * half] as const),
      );
    }
    c.fillStyle = "#fffdf8";
    for (const { x, y, size, falls, leaves } of grains) {
      const down = age - leaves;
      if (down <= 0) continue;
      c.globalAlpha = 0.9 * ease(down, 0, 0.15) * (1 - ease(down, 0.55, 1));
      c.beginPath();
      c.arc(
        at.x + x * r * wide * 1.2 - 12 * down,
        at.y - sinks * 0.4 + y * r + falls * down,
        ...([size, 0, 7] as const),
      );
      c.fill();
    }
    c.restore();
  };
}
