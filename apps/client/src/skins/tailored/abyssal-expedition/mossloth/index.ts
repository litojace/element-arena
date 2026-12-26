import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { holding } from "../../holding";
import { dungarees } from "../../neon-campus/props/dungarees";
import { sleevesPawOut } from "../../paw-out";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { hose } from "../props/hose";
import { BRASS, STEEL } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { weightBelt } from "../props/weight-belt";
import { INK, KNIT, RUBBER, WOOL } from "./cloth";
import { heldBowl } from "./fishbowl";
import { watchCap } from "./watch-cap";

const { front, side } = ARM_POSES.mossloth;
const sleeves = sleevesPawOut(
  {
    fabric: WOOL,
    ink: INK,
    ease: [2.8, 3.4, 4],
    cuff: { fabric: WOOL, share: 0.2, line: KNIT.base },
  },
  { front, side, long: 0.62 },
);
const HOSE: Record<"down" | "left", string> = {
  down: "M116 121Q131 132 126 149",
  left: "M76 121Q69 133 76 149",
};
const clothes = (k: Kit, dir: RedesignView) =>
  seat(k, dir, RUBBER) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: WOOL,
    ink: INK,
    sewnOn: (kit, on) =>
      dungarees(kit, on, dir, {
        cloth: RUBBER,
        thread: RUBBER.light,
        button: BRASS.base,
      }) + weightBelt(on, dir, { web: KNIT, metal: BRASS, ink: INK, v: 151 }),
  }) +
  (dir === "up" ? "" : hose(HOSE[dir], KNIT, INK)) +
  neckRing(k, dir, STEEL, INK);

/**
 * Mossloth "Coral Keeper": it looks after the reef's smallest, in coral rubber
 * waders and a rolled knit cap, one shining fish in a bowl on its palm.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, RUBBER),
      ...holding(sleeves(view), heldBowl(view)),
      body: { over: (k) => clothes(k, dir) },
      flame: { keep: "", over: (k) => watchCap(k, dir) },
    };
  },
};
