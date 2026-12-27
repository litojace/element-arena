import { turningLantern } from "../../props/turning-lantern";
import type { TailoredLayers, TailorView } from "../../types";

/** The marching lantern, hung from its own crook in its own lamp's place. */
export const lantern = ({ small }: TailorView): TailoredLayers => ({
  tail: {
    over: (k) =>
      turningLantern(k, "marching", { from: [179, 98], size: 1, small }),
  },
});
