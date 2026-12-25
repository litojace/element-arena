import type { TailoredCostume } from "../../types";
import { armor } from "./armor";
import { bamboo } from "./bamboo";
import { headwear } from "./headwear";
import { sleeves } from "./sleeves";

/**
 * Cindrake "Thánh Gióng": the boy who rode an iron horse, in the iron hat and
 * the iron armor the tale names, with the golden bamboo he pulled up by the
 * roots when his iron weapon broke.
 */
export const CINDRAKE: TailoredCostume = {
  dress(view) {
    const worn = sleeves(view),
      held = bamboo(view);
    return {
      ...headwear(view),
      ...worn,
      ...(view.arms === "rest" &&
        Object.fromEntries(
          Object.entries(held).map(([arm, { under }]) => [
            arm,
            { ...worn[arm as "armL" | "armR"], under },
          ]),
        )),
      body: { over: armor(view.dir) },
    };
  },
};
