import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import type { Drape } from "../../drape";
import { holding } from "../../holding";
import { onStick } from "../../hua-yun/held-out";
import { LONG } from "../../hua-yun/middle-jacket";
import { sash } from "../../hua-yun/sash";
import type { SleevedArm } from "../../pair-of-sleeves";
import { sleevesPawOut } from "../../paw-out";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { OUT } from "../../wa-no-kokoro/mossloth/tea";
import { headGrown } from "../head-cloth";
import { linenCap } from "../linen-cap";
import { CARNELIAN, GILT, GOLD, LINEN, TURQUOISE } from "../metal";
import { shadeFan } from "../props/shade-fan";
import { tunic } from "../tunic";
import { collared } from "../worn-collar";
import { INK, PAW, PLUMES, ROSE } from "./cloth";

const { front, side } = ARM_POSES.mossloth;
/** In profile that arm reaches well ahead: the pole passes clear of the nose. */
const REACH: SleevedArm = {
  spine: [
    [88, 119, 6.4],
    [75, 124.4, 7],
    [58, 131.4, 6.8],
    [39, 137.4, 5.6],
  ],
  wrist: 1,
};
const sleeves = sleevesPawOut(
  {
    fabric: ROSE,
    ink: INK,
    ease: [2.6, 4, 6],
    cuff: { fabric: GILT, share: 0.17, line: TURQUOISE },
    bow: 3,
    crush: 0.6,
  },
  { front, side, long: 0.7, out: { front: OUT.front, side: REACH } },
);
const HELD = {
  down: {
    top: [38.2, 47.5],
    foot: [66.2, 166.5],
    paw: [60.2, 143.9],
    wrist: [66.8, 134.2],
  },
  left: {
    top: [52.1, 39.3],
    foot: [52.5, 157.3],
    paw: [52.3, 133.3],
    wrist: [48.2, 134],
  },
} as const;
const arms = (view: TailorView) =>
  holding(
    sleeves(view),
    onStick(view, HELD, PAW, (k, { top, foot }) =>
      slungProp(
        "shade-fan",
        shadeFan(k, {
          foot,
          neck: top,
          tones: PLUMES,
          inlay: TURQUOISE,
          ink: INK,
          size: 0.92,
        }),
      ),
    ),
  );
/** A fringe of gold threads along the hem, under a woven border. */
const fringe = (on: Drape) =>
  on
    .along(163, -0.98, 0.98, 27)
    .map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}v5.4`)
    .join("");
const robe = (dir: RedesignView) => (k: Kit) => {
  let cloth: Drape | undefined;
  const worn = tunic(k, dir, {
    cloth: ROSE,
    ink: INK,
    cut: LONG,
    foot: 166,
    worn: (_, on) => {
      cloth = on;
      const threads = fringe(on);
      return (
        line(threads, GOLD.deep, 2.8) +
        line(threads, GOLD.base, 1.7) +
        line(on.level(161.4), GOLD.deep, 5) +
        line(on.level(161), TURQUOISE, 3) +
        line(on.level(157.6), GOLD.base, 1.7)
      );
    },
  });
  return (
    worn +
    sash(k, cloth!, dir, { cloth: GILT, from: 136, to: 143.6, tip: TURQUOISE })
  );
};
const CAP: Record<RedesignView, { foot: readonly Pt[]; seams: string }> = {
  down: {
    foot: [
      [50, 77],
      [78, 67.4],
      [100, 65.6],
      [122, 67.4],
      [150, 77],
    ],
    seams: "M100 44V68M84 47Q77 56 77 70M116 47Q123 56 123 70",
  },
  left: {
    foot: [
      [50, 71],
      [80, 66.6],
      [102, 67.8],
      [124, 72.4],
      [150, 84],
    ],
    seams: "M98 44Q91 54 91 68M112 45Q119 56 119 72",
  },
  up: {
    foot: [
      [50, 75],
      [78, 84.6],
      [100, 86],
      [122, 84.6],
      [150, 75],
    ],
    seams: "M100 44V86M83 47Q74 62 75 84M117 47Q126 62 125 84",
  },
};
/**
 * Mossloth "Shade Bearer": in no hurry at all, it walks beside the court in a
 * desert-rose robe with a gold fringe and keeps everyone cool under a great fan
 * of ostrich plumes.
 */
export const MOSSLOTH: TailoredCostume = {
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      ...collared(dir, robe(dir), {
        rows: [TURQUOISE, "#fff3d6", CARNELIAN],
        drops: "#ffb52e",
        ink: INK,
      }),
      head: {
        over: (k) =>
          linenCap(k, {
            over: headGrown(dir, 2.2),
            ...CAP[dir],
            cloth: LINEN,
            band: GILT,
            ink: INK,
          }),
      },
    };
  },
};
