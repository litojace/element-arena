import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import type { TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { headBand } from "../kit/head-band";
import { lightSeam } from "../kit/light";
import { smallSun } from "../kit/sun";
import { CREAM, DAWN, GOLD, INK, SUN } from "./cloth";

/** A small warm sun in the brass dish it is carried in; the dish's rim at (0, 0). */
export const dishedSun = (k: Kit) =>
  airLight(
    0,
    -9,
    27,
    k.radial(
      "warm",
      [0, -9, 27],
      [
        [0.3, SUN.heart, 0.7],
        [1, SUN.heart, 0],
      ],
    ),
  ) +
  path("M-15 0Q0 -5 15 0Q0 5 -15 0Z", GOLD.deep, ' stroke-width="1.8"') +
  group(smallSun(k, "sun", 11, SUN), "translate(0 -8)") +
  k.form(
    "M-15.6 -.4Q0 5.4 15.6 -.4Q14 9.6 5 11.4H-5Q-14 9.6 -15.6 -.4Z",
    k.linear(
      "dish",
      [-14, 0, 14, 10],
      [
        [0, GOLD.lit],
        [0.45, GOLD.mid],
        [1, GOLD.deep],
      ],
    ),
    line("M-12.6 3Q0 8 12.6 3", GOLD.lit, 1.4),
  );

const BAND: TiltedRing = {
  head: "sunbara",
  brow: 69,
  nape: 75,
  tall: 8,
  thick: 1.6,
};
/** Half a sun coming up over the band, its rays short and blunt. */
const sunrise = (k: Kit) => {
  const rays = [-72, -48, -24, 0, 24, 48, 72]
    .map((a, i) =>
      group(
        path(
          `M-3.4 -15H3.4L1.7 ${i % 2 ? -23 : -26}Q0 ${i % 2 ? -25 : -28} -1.7 ${i % 2 ? -23 : -26}Z`,
          i % 2 ? DAWN.base : GOLD.mid,
          ' stroke-width="1.8"',
        ) + line(`M-1 -17V${i % 2 ? -21.4 : -24}`, GOLD.lit, 1.1),
        `rotate(${a})`,
      ),
    )
    .join("");
  return (
    rays +
    lit(
      k.form(
        "M-15 2A15 15 0 0 1 15 2Z",
        k.radial(
          "rise",
          [-3, -4, 17],
          [
            [0, "#fffbe0"],
            [0.5, SUN.heart],
            [1, SUN.edge],
          ],
        ),
        flat("M-9 2A9 9 0 0 1 9 2Z", "#ffffff", 0.4),
      ),
      SUN.heart,
    )
  );
};
const RISES: Record<"down" | "left", string> = {
  down: "translate(100 64)",
  left: "translate(75 69) rotate(-24) scale(.74 1)",
};
export const visor = (k: Kit, dir: RedesignView) => {
  const band = headBand(
    k,
    dir,
    BAND,
    CREAM,
    (run) =>
      lightSeam(run(0.5), SUN.heart, SUN.ground, 2) +
      line(run(0.06) + run(0.94), GOLD.mid, 1.7),
  );
  const knot =
    dot(0, 0, 6, 5.4, INK) +
    dot(0, 0, 4.6, 4, GOLD.mid) +
    dot(-1, -1, 1.6, 1.4, GOLD.lit);
  return `<g data-hat="worn">${
    dir === "up"
      ? band + group(knot, "translate(100 75)")
      : dir === "left"
        ? band + group(sunrise(k), RISES[dir])
        : group(sunrise(k), RISES[dir]) + band
  }</g>`;
};
