import { dot, flat, group, line, path } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment, sideOf } from "../alma-mexicana/garment";
import { fabric } from "../fabric";
import { cutTo } from "../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import type { Kit, TailoredCostume } from "../types";
import { petalRing } from "./kit/petal-ring";

const INK = "#7a2a4a";
const BUTTER = fabric("cotton", "#ffe07a", {
    light: "#fffbdc",
    deep: "#cf8f3a",
  }),
  PINK = fabric("cotton", "#f4709f", { light: "#ffc2d8", deep: "#a8345f" });
const SMOCK = cutTo({ hem: 159, wide: [36, 35] });
const { front, side, far } = ARM_POSES.lumoth;
const LONG = 0.42;
const sleeves = pairOfSleeves(
  {
    fabric: BUTTER,
    ink: INK,
    ease: [3, 5.6, 5.2],
    cuff: { fabric: PINK, share: 0.26, line: PINK.light },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** A maple's key: two seeds, a papery wing to each. */
const wing = (way: 1 | -1) =>
  group(
    path(
      "M1 -1Q8 -6.6 15 -2Q19 2.4 15.6 7.6Q8 7.6 2 2.6Z",
      "#ff9a6a",
      ` stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`,
    ) +
      line("M4 .6Q10 -.4 15 4M5 1.6Q10 3 14 6", "#c0443a", 0.9, 0.8) +
      dot(1.8, 0.6, 4, 3.4, INK) +
      dot(1.8, 0.4, 2.7, 2.2, "#d9483f") +
      dot(1, -0.4, 0.9, 0.7, "#ffd2b0"),
    `scale(${way} 1) rotate(24)`,
  );
const key = (dir: RedesignView) =>
  dir === "up"
    ? ""
    : group(
        line("M0 0Q-1 -5 1.4 -7.6", INK, 3.4) +
          line("M0 0Q-1 -5 1.4 -7.6", "#8fbf4a", 1.6) +
          wing(-1) +
          wing(1),
        `translate(${dir === "left" ? 85 : 100} 132) scale(${dir === "left" ? 0.72 : 0.86} .86)`,
      );
const smock = (k: Kit, dir: RedesignView) => {
  const on = SMOCK.on[sideOf(dir)];
  return (
    garment(k, dir, {
      cut: SMOCK,
      cloth: BUTTER,
      ink: INK,
      folds: [
        [-0.7, 130, 7],
        [-0.28, 138, 5.4],
        [0.3, 136, 5.4],
        [0.7, 130, 7],
      ],
      // The moth's own bands: pink over butter, wider toward the hem.
      woven: () =>
        flat(on.band(152, 172), PINK.base) +
        line(on.level(152), PINK.light, 1.6, 0.9) +
        line(on.level(146.6), PINK.base, 2.2),
    }) +
    petalRing(k, on, {
      name: "ruff",
      cut: "round",
      cloth: PINK,
      ink: INK,
      at: 112,
      count: 7,
      long: 13,
      wide: 7.4,
    }) +
    key(dir)
  );
};

/**
 * Lumoth "Rosy Maple": a velvet smock in the rosy maple moth's butter and
 * pink, pinned with a key from the tree it is named for.
 */
export const LUMOTH: TailoredCostume = {
  takesOff: ["scarf"],
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => smock(k, view.dir) },
  }),
};
