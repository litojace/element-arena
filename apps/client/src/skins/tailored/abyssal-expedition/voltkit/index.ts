import { line, path, smooth } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn } from "../../drape";
import { holding } from "../../holding";
import { inked } from "../../neon-campus/props/inked";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { diveSuit, zip } from "../props/dive-suit";
import { hose } from "../props/hose";
import { STEEL } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { weightBelt } from "../props/weight-belt";
import { INK, RUBBER, YELLOW } from "./cloth";
import { faceplate } from "./faceplate";
import { heldTorch } from "./torch";

const LONG = 0.68;
const { front, side, far } = ARM_POSES.voltkit;
/** A yellow taped seam down each arm, a yellow cuff. */
const sleeves = pairOfSleeves(
  {
    fabric: RUBBER,
    ink: INK,
    ease: [2.6, 3.2, 3],
    cuff: { fabric: YELLOW, share: 0.17, line: YELLOW.light },
    worn: (spots) => {
      const d = smooth(
        spots.slice(3).map(({ x, y }) => [x, y]),
        false,
      );
      return line(d, RUBBER.deep, 4.2) + line(d, YELLOW.base, 2.2);
    },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** The bolt of its trade on the back. */
const bolt = inked(path("M3 -13L-8 2H-1L-4 13L8 -3H1Z", YELLOW.base), INK, 2);
/** From the neck ring round to the belt. */
const HOSE: Record<"down" | "left", string> = {
  down: "M116 121Q127 132 117 148",
  left: "M77 121Q70 134 76 148",
};
const suit = (k: Kit, dir: RedesignView) =>
  diveSuit(k, dir, {
    cloth: RUBBER,
    ink: INK,
    tape: YELLOW.base,
    sewnOn: (_, on) =>
      zip(on, dir, STEEL.light, RUBBER.deep) +
      (dir === "up" ? sewn(bolt, on.spot(0, 135)) : "") +
      weightBelt(on, dir, { web: YELLOW, metal: STEEL, ink: INK }),
  }) +
  (dir === "up" ? "" : hose(HOSE[dir], STEEL, INK)) +
  neckRing(k, dir, STEEL, INK);

/**
 * Voltkit "Arc Diver": the expedition's welder, in taped blue rubber, its round
 * faceplate swung up and the arc lit in its fist.
 */
export const VOLTKIT: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, RUBBER),
      ...holding(sleeves(view), heldTorch(view)),
      body: { over: (k) => suit(k, dir) },
      flame: { keep: "", over: (k) => faceplate(k, dir) },
    };
  },
};
