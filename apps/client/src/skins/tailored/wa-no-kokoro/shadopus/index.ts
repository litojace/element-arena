import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { behind, hood, SHELL } from "./hood";
import { CUT, jacket } from "./jacket";

/**
 * Shadopus "Shinobi": a spy of the old tales in the dark blue of dusk, a steel
 * plate on the hood, with a throwing star in one arm and a scroll in another.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: [159, 165] },
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    body: {
      keep: CUT[view.dir === "left" ? "side" : "front"],
      over: jacket(view),
    },
    // Its own mask is tied under the hood: no knot shows past it.
    head: {
      keep: SHELL[view.dir],
      under: behind(view.dir),
      over: hood(view.dir),
    },
  }),
};
