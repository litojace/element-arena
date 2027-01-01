/** The chimney squeezes out one lumpy puff of flour: it leans with the wind and
 *  sinks on the tiles. In the street's own units. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { clamp, ease } from "../../../engine/time";
import type { Pen } from "../kitchen/materials";
import { paintPuffs } from "../kitchen/puffs";
import { CHIMNEY } from "./front";

/** White in an evening's shade: it has no light of its own. */
const TONES = { shade: "184,170,204", lit: "252,248,252", firm: 0.72 } as const;
/** The mouth it comes out of. */
const MOUTH = { x: CHIMNEY.x + CHIMNEY.w / 2, y: CHIMNEY.y - 9 } as const;
const BILLOWS = 15,
  GRAINS = 90;
/** The last lump leaves so long after the first; each swells in so long. */
const SQUEEZED = { over: 0.24, swells: 0.34 } as const;
/** How far the first one gets over the mouth, and where all of it lies down:
 *  so far to its left and below it. */
const RISES = 62,
  LIES = { left: 62, below: 96, from: 0.42, by: 1.12 } as const;

export function createHiccup() {
  const puffs = paintPuffs(TONES, 43),
    luck = rng(44),
    // (The first out is on top, and the largest.)
    billows = Array.from({ length: BILLOWS }, (_, i) => {
      const nth = i / (BILLOWS - 1);
      return {
        ...{ puff: puffs[i % puffs.length], leaves: SQUEEZED.over * nth },
        rises: RISES * (1 - 0.72 * nth),
        aside: (luck() - 0.5) * 46 * (1 - 0.55 * nth),
        wide: (15 + 9 * luck()) * (1 - 0.35 * nth),
      };
    }),
    grains = Array.from({ length: GRAINS }, () => ({
      ...{ x: luck() * 2 - 1, y: luck(), size: 0.6 + luck() * 0.8 },
      ...{ falls: 60 + 60 * luck(), leaves: 0.4 + 0.4 * luck() },
    }));
  /** `age` seconds after the hiccup. */
  return (c: Pen, age: number) => {
    if (age <= 0) return;
    const lies = ease(age, LIES.from, LIES.by) ** 1.3,
      left = LIES.left * lies + 10 * age,
      /** On the tiles it spreads and is lower. */
      flat = ease(age, 0.75, LIES.by);
    c.save();
    // It comes from inside: what is still in the chimney is behind its wall.
    // Once out it sinks on our side of it, before the bricks.
    const wall = MOUTH.y + CHIMNEY.h * ease(age, 0.38, 0.55);
    c.beginPath();
    c.rect(0, 0, 2 * MOUTH.x, 2 * MOUTH.y);
    c.rect(CHIMNEY.x - 5, wall, CHIMNEY.w + 10, CHIMNEY.h);
    c.clip("evenodd");
    // (The last ones out are behind.)
    for (const { puff, leaves, rises, aside, wide } of [...billows].reverse()) {
      const own = age - leaves;
      if (own <= 0) continue;
      const out = 1 - Math.exp(-own * 9),
        swells = clamp(own / SQUEEZED.swells),
        r = wide * (0.42 + 0.72 * swells),
        up = rises * out * (1 - 0.72 * flat),
        x = MOUTH.x + aside * swells * (1 + 0.7 * flat) - left,
        y = MOUTH.y + 8 * (1 - out) - up + LIES.below * lies;
      c.globalAlpha = 1 - 0.55 * ease(age, 0.95, 1.2);
      c.drawImage(puff, x - 1.35 * r, y - 1.35 * r, 2.7 * r, 2.7 * r);
    }
    c.fillStyle = `rgb(${TONES.lit})`;
    for (const { x, y, size, falls, leaves } of grains) {
      const down = age - leaves;
      if (down <= 0) continue;
      c.globalAlpha = 0.8 * ease(down, 0, 0.15) * (1 - ease(down, 0.45, 0.8));
      c.beginPath();
      c.arc(
        MOUTH.x - left + x * 34 - 8 * down,
        MOUTH.y - 30 * y + LIES.below * lies * 0.8 + falls * down,
        ...([size, 0, 7] as const),
      );
      c.fill();
    }
    c.restore();
  };
}
