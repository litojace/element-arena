import { gorget } from "../../armor/harness";
import type { TailoredCostume } from "../../types";
import { armor, shoulders, sleeves } from "./armor";
import { STEEL } from "./crimson";
import { headgear } from "./hood";
import { lantern } from "./lantern";
import { back } from "./throne";

/**
 * Duskveil "Crimson Sovereign": the king nobody has seen by day. A hood of
 * steel lames with a ring of briar spikes and a dragon's horns, a collar as high as
 * its opinion of itself, a rose for a seal, and one drop of light in a cage.
 *
 * - Stage I: the hood, the harness over its robe, the cape, the lantern.
 * - Stage II: thorns on the shoulders and elbows, a wide cape.
 * - Stage III: the throne it brought along, wound in briar roses.
 */
export const CRIMSON_SOVEREIGN: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    return {
      ...sleeves(view),
      ...headgear(view),
      body: { over: armor(view) },
      tail: lantern(view),
      wings: back(view),
      // Over the sleeves, which lie on its body.
      scarf: {
        keep: "",
        over: (k) => shoulders(k, view) + gorget(view, STEEL)(k),
      },
    };
  },
};
