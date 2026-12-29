import { line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { dungarees } from "../../neon-campus/props/dungarees";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { hose } from "../props/hose";
import { BRASS } from "../props/metal";
import { weightBelt } from "../props/weight-belt";
import { CORAL, INK, TEAL, WOOL } from "./cloth";
import { towerCap } from "./tower-cap";

const LONG = 0.68;
const { front, side, far } = ARM_POSES.tidefin;
const sleeves = pairOfSleeves(
  {
    fabric: WOOL,
    ink: INK,
    ease: [3, 4.2, 4],
    cuff: { fabric: WOOL, share: 0.2, line: CORAL.base },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** A thick roll-neck, ribbed. */
const ROLL: Record<RedesignView, string> = {
  down: "M71 112Q100 125 129 112",
  left: "M73 113Q99 126 125.4 112",
  up: "M71 112Q100 123.4 129 112",
};
const rollNeck = (dir: RedesignView) =>
  line(ROLL[dir], INK, 13.4) +
  line(ROLL[dir], WOOL.base, 9.8) +
  `<path d="${ROLL[dir]}" fill="none" stroke="${WOOL.deep}" stroke-width="9.8" stroke-dasharray="1 3" opacity=".55"/>`;
/** The breathing hose clipped to its bib. */
const HOSE: Record<"down" | "left", string> = {
  down: "M83 118Q72 131 84 147",
  left: "M76 119Q68 132 75 147",
};
const clothes = (k: Kit, dir: RedesignView) =>
  seat(k, dir, TEAL) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: WOOL,
    ink: INK,
    sewnOn: (kit, on) =>
      dungarees(kit, on, dir, {
        cloth: TEAL,
        thread: CORAL.light,
        button: BRASS.base,
      }) + weightBelt(on, dir, { web: CORAL, metal: BRASS, ink: INK, v: 151 }),
  }) +
  (dir === "up" ? "" : hose(HOSE[dir], BRASS, INK)) +
  rollNeck(dir);

/**
 * Tidefin "Reef Submariner": the submarine's own crew, in a roll-neck under
 * its bib trousers, with the boat's tower for a cap and its periscope up.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [157.4, 162], longer: 4, rides: 3 },
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, TEAL),
      ...sleeves(view),
      body: { over: (k) => clothes(k, dir) },
      flame: { keep: "", over: (k) => towerCap(k, dir) },
    };
  },
};
