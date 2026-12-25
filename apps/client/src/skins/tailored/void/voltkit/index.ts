import { sabaton } from "../../armor/limbs";
import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { cape, tailGuard, wings } from "./back";
import { gorget, harness, pauldrons } from "./harness";
import { browShade, earPort, helm } from "./helm";
import { STORM } from "./steel";

/**
 * Voltkit "Storm Revenant": a knight the storm would not let lie. Black plate
 * with the lightning still in its cleft, a sallet its ears come out of and a
 * plume of storm on it, and Stormfang, a glaive forged round a bolt.
 *
 * - Stage I: the whole harness, the helm, the glaive.
 * - Stage II: pauldrons, two blades on the helm, a torn cape, steel bones on
 *   its glider wings.
 * - Stage III: a crown of blades, spiked shoulders, and the storm's own wings.
 */
export const STORM_REVENANT: TailoredCostume = {
  whole: true,
  earThrough: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...arms(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, STORM) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, STORM) },
      wings: wings(view),
      tail: { over: tailGuard(view) },
      ...(view.dir === "up" && { backpiece: { over: cape(view) } }),
      body: { over: harness(view) },
      shoulder: { over: pauldrons(view) },
      scarf: { over: gorget(view) },
      head: { over: browShade(view) },
      flame: { over: helm(view) },
      ears: { over: earPort(view) },
    };
  },
};
