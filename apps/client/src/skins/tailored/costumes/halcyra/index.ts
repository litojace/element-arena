import type { TailoredCostume } from "../../types";
import { dress } from "./dress";
import { headdress } from "./headdress";

/**
 * Halcyra "Chim Lạc Đông Sơn": the bird of the bronze drums, in the buttoned
 * dress of the woman on the dagger from Núi Nưa and a tuft of plumes.
 */
export const HALCYRA: TailoredCostume = {
  dress: (view) => ({
    ...headdress(view),
    body: { over: dress[view.dir] },
  }),
};
