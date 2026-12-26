import { flat, path, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import type { TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { GILT, GOLD } from "../metal";
import { starPath } from "../star";
import { tallCap } from "../tall-cap";
import { collared } from "../worn-collar";
import { INK, MIDNIGHT, STARLIGHT } from "./cloth";
import { COLLAR, robe, SLEEVES } from "./robe";

/** The sky on its cap: stars and their sizes, and the young moon in front. */
const SKY: Record<RedesignView, readonly (readonly [Pt, number])[]> = {
  down: [
    [[80, 29], 3.2],
    [[121, 30], 3.2],
    [[72, 50], 3],
    [[129, 51], 3],
    [[78, 60], 2.4],
    [[122, 60], 2.4],
    [[100, 23], 2.8],
  ],
  left: [
    [[93, 27], 3],
    [[114, 25], 3],
    [[130, 37], 3.2],
    [[109, 43], 3.4],
    [[134, 56], 3.2],
    [[108, 59], 2.8],
    [[70, 57], 2.4],
  ],
  up: [
    [[81, 31], 3.2],
    [[119, 31], 3.2],
    [[100, 24], 2.8],
    [[100, 44], 4],
    [[74, 56], 3],
    [[126, 56], 3],
    [[100, 68], 3],
  ],
};
const MOON: Partial<Record<RedesignView, readonly [Pt, number]>> = {
  down: [[100, 43], 0.95],
  left: [[82, 48], 0.76],
};
const moon = ([[x, y], across]: readonly [Pt, number]) =>
  `<g transform="translate(${x} ${y}) scale(${across} 1)">${lit(
    path(
      "M-11 -5Q-9 9 2.4 9.4Q10 9 11.4 -5Q7 2.6 0.4 2.8Q-6.6 2.8 -11 -5Z",
      "#fff3c4",
      ` stroke="${INK}" stroke-width="1.8"`,
    ) +
      flat(
        "M-8.4 -0.6Q-5 6.6 2 7Q7 6.8 9 1Q5 5 0.4 5Q-5 4.6 -8.4 -0.6Z",
        GOLD.base,
      ),
    STARLIGHT,
    "pulse",
  )}</g>`;
/**
 * Mystowl "Royal Astronomer": it reads the hours of the night by the stars, in
 * a night-blue robe and a tall cap with the young moon, a plumb line at the
 * belt.
 */
export const MYSTOWL: TailoredCostume = {
  onShoulders: true,
  headdress: true,
  dress: ({ dir }) => {
    const at = MOON[dir];
    return {
      wings: { over: wingCaps(dir, SLEEVES) },
      ...collared(dir, robe(dir), COLLAR),
      flame: {
        over: (k) =>
          tallCap(k, dir, {
            cloth: MIDNIGHT,
            band: GILT,
            ink: INK,
            worn: () =>
              SKY[dir]
                .map(([p, r], i) =>
                  i % 3
                    ? flat(starPath(p, r), STARLIGHT)
                    : lit(
                        flat(starPath(p, r), STARLIGHT),
                        STARLIGHT,
                        "twinkle",
                      ),
                )
                .join(""),
          }) + (at ? moon(at) : ""),
      },
    };
  },
};
