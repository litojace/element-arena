import {
  dot,
  flat,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { onPalm } from "../../stars-stripes/props/on-palm";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { star } from "../../stars-stripes/props/star";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { browBand } from "../props/brow-band";
import { inked } from "../props/inked";
import { softLight } from "../props/soft-light";

const INK = "#391e0a";
const GREEN = fabric("silk", "#22a05a", { light: "#a4f0b4", deep: "#0f5238" }),
  WHITE = fabric("cotton", "#fbfaf2", { light: "#ffffff", deep: "#a9b3a2" });
const GOLD = "#ffd23f",
  BALL = { lit: "#ffc07a", mid: "#ee7d2c", deep: "#a8431a", line: "#5a240c" };
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#e59960", mid: "#dc7a31", deep: "#b26227", ink: INK },
};
const { front, side } = ARM_POSES.terradon;
/** The long tight sleeves players wear under a jersey. */
const sleeves = sleevesPawOut(
  {
    fabric: WHITE,
    ink: INK,
    ease: [2, 2, 2],
    cuff: { fabric: GREEN, share: 0.16, line: GREEN.light },
    crush: 0.5,
  },
  { front, side, long: 0.6 },
);
/** The ball, standing on (0, 0): its seams run round it. */
const RADIUS = 14;
const basketball = (k: Kit) =>
  `<g transform="translate(0 ${-RADIUS}) rotate(-18)">${k.form(
    `M0 ${-RADIUS}A${RADIUS} ${RADIUS} 0 1 1 -.01 ${-RADIUS}Z`,
    k.radial(
      "ball",
      [-4, -6, 21],
      [
        [0, BALL.lit],
        [0.45, BALL.mid],
        [1, BALL.deep],
      ],
    ),
    line(
      `M-16 1Q0 5 16 1M1 -16Q-3 0 1 16M-11 -12Q-1 -2 -10 12M11 -12Q3 0 12 11`,
      BALL.line,
      1.7,
    ) + dot(-5.4, -7.4, 3.2, 2, "#fff0d8", 0.85),
  )}</g>`;
const ball = onPalm("basketball", { fur: PAW.fur }, basketball, {
  down: { palm: [55.2, 146.8], wrist: [72.5, 131.9] },
  left: { palm: [56, 148.9], wrist: [75.8, 132] },
});
/** White down its sides, a big star where a number would be. */
const panels = (on: Drape, dir: RedesignView) =>
  (dir === "left" ? [0.74] : [-0.8, 0.8])
    .map((u) => {
      const run = smooth(on.down(u, 112, 166), false);
      return line(run, GOLD, 9.6) + line(run, WHITE.base, 7);
    })
    .join("");
const chestStar =
  inked(path(star(12.4, 0.5), WHITE.base), INK, 2) + flat(star(7.4, 0.5), GOLD);
const NECK: Record<RedesignView, string> = {
  down: "M80 108Q84 125 100 126Q116 125 120 108",
  left: "M70 112Q76 124 87 124.6Q104 124 108 108",
  up: "M76 110Q100 122 124 110",
};
const jersey = (k: Kit, dir: RedesignView) =>
  seat(k, dir, GREEN) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: GREEN,
    ink: INK,
    woven: (_, on) => panels(on, dir),
    sewnOn: (kit, on) =>
      (dir === "up"
        ? ""
        : flat(`${NECK[dir]}V100H70Z`, WHITE.base) +
          line(NECK[dir], INK, 5.4) +
          line(NECK[dir], GOLD, 3)) +
      sewn(
        softLight(kit, [0, 0, 17], "#fff3a0") + chestStar,
        on.spot(frontOf(dir), 141),
        dir === "left" ? 1 : 1.06,
      ) +
      line(on.level(155), GOLD, 1.8),
  });

/**
 * Terradon "Team Captain": the team's green jersey with the captain's star,
 * a sweatband and the match ball on its palm.
 */
export const TERRADON: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, GREEN, true),
      ...holding(sleeves(view), ball(view)),
      body: { over: (k) => jersey(k, dir) },
      flame: {
        keep: "",
        over: (k) =>
          browBand(k, dir, {
            head: "terradon",
            brow: 69.4,
            nape: 73,
            tall: 9.4,
            thick: 1.4,
            cloth: WHITE,
            stripes: [
              [0.36, GREEN.base, 2],
              [0.68, GREEN.base, 2],
            ],
          }),
      },
    };
  },
};
