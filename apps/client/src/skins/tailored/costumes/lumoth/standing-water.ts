import { flat, line, smooth } from "../../../../champion-redesign/kit";
import { sewn, type Drape } from "../../drape";
import type { Kit } from "../../types";
import { CREAM, GOLD, JADE, RED, SKY, THREAD } from "./cloth";

/**
 * The hem of a court robe (tam sơn thủy ba): water standing in slanted stripes
 * of many colors, a crest of foam along its top, and three peaks in it.
 */
const STRIPES = [JADE.base, CREAM, SKY, THREAD, RED] as const;
const FOOT = 172;
/** How far each stripe leans round the body as it goes down. */
const LEAN = 0.09;

const peaks = (on: Drape, top: number, u: number) =>
  sewn(
    flat(
      "M-8 6Q-6 -1 -4.6 -1Q-3.2 -1 -2.6 1Q-1.4 -5.6 0 -5.6Q1.4 -5.6 2.6 1Q3.2 -1 4.6 -1Q6 -1 8 6Z",
      JADE.deep,
    ) +
      flat(
        "M-6.8 6Q-5.6 0.4 -4.6 0.4Q-3.4 0.4 -2.4 3Q-1 -4.2 0 -4.2Q1 -4.2 2.4 3Q3.4 0.4 4.6 0.4Q5.6 0.4 6.8 6Z",
        JADE.base,
      ) +
      line("M0 -3.4V5M-4.6 1.4V5M4.6 1.4V5", THREAD, 0.8, 0.9),
    on.spot(u, top + 1),
  );

export function standingWater(
  k: Kit,
  on: Drape,
  top: number,
  at: readonly number[] = [-0.56, 0, 0.56],
) {
  const count = 26,
    step = 2 / count;
  const water = Array.from({ length: count + 2 }, (_, i) => {
    const u = -1 + (i - 1) * step,
      edge = (v: number, by: number) => {
        const { x, y } = on.spot(
          Math.max(-1, Math.min(1, u + by + (LEAN * (v - top)) / (FOOT - top))),
          v,
        );
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
      };
    return flat(
      `M${edge(top, 0)}L${edge(top, step)}L${edge(FOOT, step)}L${edge(FOOT, 0)}Z`,
      STRIPES[i % STRIPES.length],
    );
  }).join("");
  const foam = Array.from({ length: 11 }, (_, i) =>
    on.spot(-1 + (i + 0.5) * (2 / 11), top + 0.4),
  )
    .map(
      ({ x, y, narrow }) =>
        `M${(x - 3.4 * narrow).toFixed(1)} ${(y + 0.8).toFixed(1)}Q${x.toFixed(1)} ${(y - 4).toFixed(1)} ${(x + 3.4 * narrow).toFixed(1)} ${(y + 0.8).toFixed(1)}`,
    )
    .join("");
  return (
    line(on.level(top - 0.6), GOLD.deep, 2.4, 0.5) +
    k.cut(water, on.band(top, FOOT)) +
    at.map((u) => peaks(on, top, u)).join("") +
    line(foam, JADE.deep, 2.6) +
    line(foam, CREAM, 1.4) +
    line(smooth(on.along(165.2), false), GOLD.deep, 5) +
    line(smooth(on.along(165.2), false), THREAD, 3.4)
  );
}
