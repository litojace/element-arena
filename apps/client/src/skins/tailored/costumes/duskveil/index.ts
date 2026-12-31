import type { TailoredCostume } from "../../types";
import { gown } from "./gown";
import { headwear } from "./headwear";
import { lantern } from "./lantern";
import { sleeves } from "./sleeves";

/**
 * Duskveil "Đèn Kéo Quân": a teacher of the old north walking home by the
 * light of a marching lantern, in black gauze over white and a wound turban.
 */
export const DUSKVEIL: TailoredCostume = {
  heldOff: true,
  dress: (view) => ({
    ...headwear(view),
    ...lantern(view),
    ...sleeves(view),
    body: { over: gown[view.dir] },
  }),
};
