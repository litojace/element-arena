import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { TailoredLayers } from "../../types";
import {
  beadString,
  gat,
  gatShade,
  HORSEHAIR,
  type GatFit,
} from "../props/gat";
import { AMBER, HEAD, INK } from "./cloth";

/** The scholar's gat, on its string of amber beads. */
const HAT: Record<RedesignView, GatFit> = {
  down: { at: [100, 58], across: 52, tilt: 10, crown: 21, tall: 25 },
  left: { at: [100, 57], across: 50, tilt: 7, crown: 21, tall: 25, lean: 8 },
  up: { at: [100, 59], across: 52, tilt: 11, crown: 21, tall: 26 },
};
/** From under the brim down the cheeks, hanging loose below the chin. */
const STRING: Partial<Record<RedesignView, readonly Pt[]>> = {
  down: [
    [58, 63],
    [53.4, 84],
    [58, 105],
    [76, 121],
    [100, 126.4],
    [124, 121],
    [142, 105],
    [146.6, 84],
    [142, 63],
  ],
  left: [
    [114, 64],
    [119.6, 84],
    [117, 104],
    [103, 119],
    [86, 123.4],
  ],
};
export const headwear = (dir: RedesignView): TailoredLayers => {
  const run = STRING[dir];
  return {
    ...(dir !== "up" && { head: { over: () => gatShade(HAT[dir], INK) } }),
    flame: {
      over: (k) =>
        (run
          ? beadString({ run, tube: "#5a3a20", bead: AMBER, ink: INK })
          : "") + gat(k, HAT[dir], { ...HORSEHAIR, head: HEAD }),
    },
  };
};
