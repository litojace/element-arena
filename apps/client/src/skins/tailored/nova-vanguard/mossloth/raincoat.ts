import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { seam } from "../../folds";
import { lit } from "../../glow";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { cutTo, FRONT } from "../kit/cuts";
import { lightSeam } from "../kit/light";
import { BOOT, CHANNEL, DROP, INK, RAIN, SUN } from "./cloth";
import { cloudlet } from "./cloud";

const COAT = cutTo({ hem: 160, wide: [39, 38], sag: 6 });
/** Drops running down the oiled cloth. */
const drop =
  lit(
    path(
      "M0 -5Q4.4 .6 2.8 3.4Q0 6 -2.8 3.4Q-4.4 .6 0 -5Z",
      DROP,
      ` stroke="${CHANNEL}" stroke-width="1.4"`,
    ),
    DROP,
  ) + line("M-1.2 .4Q-1.4 2 -.4 3", "#ffffff", 1);
const DROPS: Record<RedesignView, readonly (readonly [number, number])[]> = {
  down: [
    [-0.7, 140],
    [-0.42, 151],
    [0.44, 138],
    [0.74, 150],
  ],
  left: [
    [0.1, 140],
    [0.4, 151],
    [0.72, 139],
  ],
  up: [
    [-0.72, 142],
    [-0.4, 153],
    [0.36, 152],
    [0.72, 141],
  ],
};
const button =
  dot(0, 0, 3.4, 3.4, INK) +
  dot(0, 0, 2.4, 2.4, SUN) +
  dot(-0.6, -0.8, 0.8, 0.8, "#ffffff");
export const raincoat = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir];
  return (
    seat(k, dir, BOOT) +
    garment(k, dir, {
      cut: COAT,
      cloth: RAIN,
      ink: INK,
      folds: [
        [-0.84, 146, 6],
        [0.86, 146, 6],
        [dir === "up" ? 0 : 0.24, 150, 5],
      ],
      sewnOn: (_, on) =>
        lightSeam(on.level(157.6), DROP, CHANNEL, 2) +
        (dir === "up"
          ? ""
          : seam(on.down(c + 0.14, 120, 166), RAIN, 1.8) +
            [130, 140, 150].map((v) => sewn(button, on.spot(c, v))).join("")) +
        DROPS[dir].map(([u, v]) => sewn(drop, on.spot(u, v), 0.9)).join(""),
    })
  );
};
/** The collar is a bank of cloud. */
const PUFFS: Record<
  RedesignView,
  readonly (readonly [number, number, number])[]
> = {
  down: [
    [71, 116, 0.86],
    [129, 116, 0.86],
    [84, 121, 0.98],
    [116, 121, 0.98],
    [100, 123, 1.06],
  ],
  left: [
    [122, 115, 0.86],
    [110, 119.6, 0.96],
    [78, 117, 0.82],
    [93, 121.6, 1.02],
  ],
  up: [
    [71, 114, 0.86],
    [129, 114, 0.86],
    [84, 118, 0.98],
    [116, 118, 0.98],
    [100, 120, 1.06],
  ],
};
export const cloudCollar = (k: Kit, dir: RedesignView) =>
  PUFFS[dir]
    .map(([x, y, size], i) =>
      group(cloudlet(k, `puff${i}`), `translate(${x} ${y}) scale(${size})`),
    )
    .join("");
