import { group, mirroredPath } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { TailoredCostume, TailoredLayers } from "../../types";
import { iceComb } from "./comb";
import { finCap, iceGown, otherFinCap, PAST_CAP, shawl } from "./gown";
import { heldSpindle } from "./spindle";

/** How each fin is set in profile (champion-redesign/plush/glacelle.ts). */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};
const fins = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: { over: (k) => group(finCap(k), FIN.near) },
        armL: { over: (k) => group(finCap(k), FIN.far) },
      }
    : {
        armR: {
          keep: PAST_CAP,
          ...(dir === "up" && { under: heldSpindle(dir) }),
          over: finCap,
        },
        armL: {
          keep: mirroredPath(PAST_CAP),
          over: (k) =>
            otherFinCap(k) + (dir === "down" ? heldSpindle(dir)(k) : ""),
        },
      };

/**
 * Glacelle "Frost Weaver": it spins the frost into thread and mends the crew's
 * sails with it, in a shawl of its own weaving.
 */
export const GLACELLE: TailoredCostume = {
  dress: ({ dir }) => ({
    ...fins(dir),
    body: {
      ...(dir === "left" && { under: heldSpindle(dir) }),
      over: (k) => iceGown(k, dir) + shawl(k, dir),
    },
    flame: { keep: "", over: (k) => iceComb(k, dir) },
  }),
};
