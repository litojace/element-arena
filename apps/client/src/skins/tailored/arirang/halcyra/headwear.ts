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
import { HEAD, INK } from "./cloth";

/** The singer's black hat, its crest standing up behind it. */
const HAT: Record<RedesignView, GatFit> = {
  down: { at: [100, 58], across: 47, tilt: 9.4, crown: 20, tall: 21 },
  left: { at: [97, 57], across: 45, tilt: 6.6, crown: 20, tall: 21, lean: 4 },
  up: { at: [100, 59], across: 47, tilt: 10, crown: 20, tall: 22 },
};
/** Its string: blue glass and silver. */
const STRING: Partial<Record<RedesignView, readonly Pt[]>> = {
  down: [
    [146, 62],
    [148.6, 84],
    [143, 106],
  ],
  left: [
    [112, 63],
    [118, 84],
    [115, 104],
    [102, 118],
  ],
};
export const headwear = (dir: RedesignView): TailoredLayers => {
  const run = STRING[dir];
  return {
    head: {
      over: (k) =>
        (dir === "up" ? "" : gatShade(HAT[dir], INK)) +
        (run
          ? beadString({ run, tube: "#dfe8f6", bead: "#4fa0ea", ink: INK })
          : "") +
        gat(k, HAT[dir], { ...HORSEHAIR, head: HEAD }),
    },
  };
};
