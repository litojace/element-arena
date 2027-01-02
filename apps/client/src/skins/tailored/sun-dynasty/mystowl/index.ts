import { edgeOn } from "../../props/edge-on";
import { flat, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import type { TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { CRESCENT, crescent } from "../crescent";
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
    [[87, 49], 2.4],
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
const MOON = lit(
  crescent(INK, { lit: "#fff3c4", base: GOLD.base }),
  STARLIGHT,
  "pulse",
);
const moon = (dir: RedesignView) =>
  dir === "up"
    ? ""
    : dir === "left"
      ? edgeOn(
          { at: [66.4, 48], turn: 30 },
          {
            shape: CRESCENT,
            wall: GOLD.deep,
            face: MOON,
            deep: 2.2,
            wide: 0.5,
          },
        )
      : `<g transform="translate(100 43) scale(0.95 1)">${MOON}</g>`;
/**
 * Mystowl "Royal Astronomer": it reads the hours of the night by the stars, in
 * a night-blue robe and a tall cap with the young moon, a plumb line at the
 * belt.
 */
export const MYSTOWL: TailoredCostume = {
  onShoulders: true,
  headdress: true,
  dress: ({ dir }) => {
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
          }) + moon(dir),
      },
    };
  },
};
