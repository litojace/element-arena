import { line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { inMalletPaw } from "../../stars-stripes/props/mallet-paw";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { diveSuit } from "../props/dive-suit";
import { hose } from "../props/hose";
import { neckRing } from "../props/neck-ring";
import { weightBelt } from "../props/weight-belt";
import { DUSK, GOLD, INK, MITT, PAD } from "./cloth";
import { crescentVisor } from "./crescent-visor";
import { moonPearl } from "./moon-pearl";

const { front, hold, holdSide } = ARM_POSES.astrabun;
const LONG = 0.7;
const sleeves = pairOfSleeves(
  {
    fabric: PAD,
    ink: INK,
    ease: [3, 4, 3.8],
    cuff: { fabric: DUSK, share: 0.2, line: GOLD.base },
  },
  {
    front: endingAt(hold!, LONG),
    left: endingAt(front, LONG),
    near: endingAt(holdSide!, LONG),
  },
);
const HOSE: Record<"down" | "left", string> = {
  down: "M84 121Q69 133 74 148",
  left: "M78 121Q70 134 76 148",
};
/** Padded in soft rolls round the body, like a spacesuit for the deep. */
const suit = (k: Kit, dir: RedesignView) =>
  diveSuit(k, dir, {
    cloth: PAD,
    ink: INK,
    tape: DUSK.base,
    woven: (_, on) =>
      [127, 138]
        .map(
          (v) =>
            line(on.level(v), PAD.deep, 2, 0.75) +
            line(on.level(v + 2.6), "#ffffff", 1.6, 0.9),
        )
        .join(""),
    sewnOn: (_, on) =>
      weightBelt(on, dir, { web: DUSK, metal: GOLD, ink: INK, v: 150 }),
  }) +
  (dir === "up" ? "" : hose(HOSE[dir], DUSK, INK)) +
  neckRing(k, dir, GOLD, INK);

/**
 * Astrabun "Lunar Aquanaut": down where it is as dark as space, in a padded
 * moon suit, a new-moon visor and a pearl as bright as the full one.
 */
export const ASTRABUN: TailoredCostume = {
  heldOff: true,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...trousersOf(dir, PAD),
      ...worn,
      armR: inMalletPaw(view, worn.armR, MITT, moonPearl),
      body: { over: (k) => suit(k, dir) },
      // From the front only a crumb of it shows, under the mitt.
      ...(dir === "down" ? { tail: { keep: "" } } : {}),
      head: { over: (k) => crescentVisor(k, dir) },
    };
  },
};
