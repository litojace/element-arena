import { envelope, envelopeInProfile } from "../../costumes/sunbara/envelope";
import { holding } from "../../holding";
import type { TailoredCostume } from "../../types";
import { clothes, CUT } from "./gown";
import { melonCap } from "./melon-cap";
import { sleeves } from "./sleeves";

/**
 * Sunbara "Hongbao": the kind uncle of New Year's morning, in a gold gown and
 * a red jacket woven with coins, a tangerine for the knob of its melon cap and
 * a red envelope for whoever comes by.
 */
export const SUNBARA: TailoredCostume = {
  dress: (view) => ({
    ...holding(sleeves(view), envelope(view)),
    body: {
      // The tufts of fur at its hips stay under the gown.
      keep: CUT[view.dir === "left" ? "side" : "front"],
      over: (k) =>
        clothes(view.dir)(k) +
        (view.dir === "left" ? envelopeInProfile(k) : ""),
    },
    head: { over: melonCap(view.dir) },
  }),
};
