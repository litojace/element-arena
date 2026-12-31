import { line } from "../../../../champion-redesign/kit";
import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { chartTube } from "./chart-tube";
import { cloak } from "./cloak";
import { BRASS, INK, NIGHT } from "./cloth";
import { skyGlobe } from "./globe";
import { starDial } from "./star-dial";

const CAPS = {
  cloth: NIGHT,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) => line(hem, BRASS.deep, 5) + line(hem, BRASS.mid, 3),
} as const;

/**
 * Mystowl "Night Cartographer": it maps the sky the crew flies by, in a cloak
 * lined with a chart, a star dial on its brow and the night on a handle.
 */
export const MYSTOWL: TailoredCostume = {
  heldOff: true,
  dress: ({ dir }) => {
    const caps = wingCaps(dir, CAPS);
    return {
      wings:
        dir === "down"
          ? { over: (k) => caps(k) + skyGlobe(k, dir) }
          : dir === "up"
            ? { under: (k) => skyGlobe(k, dir), over: caps }
            : { over: caps },
      body: {
        ...(dir === "left" && {
          under: (k: Kit) => chartTube(k, dir) + skyGlobe(k, dir),
        }),
        over: (k) => cloak(k, dir) + (dir === "up" ? chartTube(k, dir) : ""),
      },
      // From the front it is behind the wings, which are its arms.
      ...(dir === "down" && { backpiece: { over: (k) => chartTube(k, dir) } }),
      flame: { keep: "", over: (k) => starDial(k, dir) },
    };
  },
};
