import { flat, line } from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, SHIRT_HEM } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import {
  endingAt,
  pairOfSleeves,
  type SleevedArm,
} from "../../pair-of-sleeves";
import type { Kit, TailoredCostume } from "../../types";
import { GOLD, INK, LAWN, VELVET } from "./cloth";
import { mask } from "./mask";
import { ruff } from "./ruff";

const LONG = 0.4;
const short = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
/** Past them its arms are bare, or no suckers would show. */
const sleeves = pairOfSleeves(
  {
    fabric: VELVET,
    ink: INK,
    ease: [2.8, 4, 3.4],
    cuff: { fabric: LAWN, share: 0.22, line: GOLD.base },
  },
  {
    front: short(REACH),
    near: short(NEAR_REACH),
    far: short(FAR_REACH),
    raised: { front: short(REACH), near: short(NEAR_REACH) },
  },
);
/** Two rows of gold diamonds, the lower one set between the upper one's. */
const diamonds = (on: Drape) =>
  (
    [
      [132, [-0.72, -0.36, 0, 0.36, 0.72]],
      [146, [-0.9, -0.54, -0.18, 0.18, 0.54, 0.9]],
    ] as const
  )
    .flatMap(([v, round]) =>
      round.map((u) =>
        sewn(
          flat("M0 -8L6.2 0L0 8L-6.2 0Z", GOLD.deep) +
            flat("M0 -6.6L5 0L0 6.6L-5 0Z", GOLD.base) +
            flat("M0 -6.6L-5 0L0 0Z", GOLD.light, 0.85),
          on.spot(u, v),
        ),
      ),
    )
    .join("");
const tunic = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: VELVET,
    ink: INK,
    woven: (_, on) => diamonds(on),
    sewnOn: (_, on) =>
      line(on.level(156), GOLD.deep, 4.4) + line(on.level(156), GOLD.base, 2.8),
  }) + ruff(k, dir);

/**
 * Shadopus "Masquerade": a velvet tunic set with gold diamonds, a pleated
 * ruff, and a jeweled half mask over its own blindfold.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: SHIRT_HEM },
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => tunic(k, dir) },
      head: { over: (k) => mask(k, dir) },
      flame: { keep: "" },
    };
  },
};
