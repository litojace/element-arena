import { holding } from "../../holding";
import type { TailoredCostume } from "../../types";
import { armor, plateOverTail } from "./armor";
import { bamboo } from "./bamboo";
import { headwear } from "./headwear";
import { sleeves } from "./sleeves";

/**
 * Cindrake "Thánh Gióng": the boy who rode an iron horse, in the iron hat and
 * the iron armor the tale names, with the golden bamboo he fought on with
 * when his iron weapon broke.
 */
export const CINDRAKE: TailoredCostume = {
  onShoulders: true,
  dress: (view) => ({
    ...headwear(view),
    ...holding(sleeves(view), bamboo(view)),
    body: { over: armor(view.dir) },
    ...(view.dir === "up" && { shoulder: { over: plateOverTail } }),
  }),
};
