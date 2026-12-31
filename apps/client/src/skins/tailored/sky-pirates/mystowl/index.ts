import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { braid } from "../kit/gold";
import { INK, PLUM } from "./cloth";
import { quartermastersCoat } from "./coat";
import { quartermastersHat } from "./hat";
import { mapTube } from "./map-tube";
import { skyChart } from "./sky-chart";

const CAPS = {
  cloth: PLUM,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) => braid(hem, 3),
} as const;

/**
 * Mystowl "Chart Quartermaster": it keeps the ship's charts, one half unrolled
 * in the wing, the rest in a case on its back, and a quill in the hat.
 */
export const MYSTOWL: TailoredCostume = {
  heldOff: true,
  dress: ({ dir }) => {
    const caps = wingCaps(dir, CAPS);
    return {
      wings:
        dir === "down"
          ? { over: (k) => caps(k) + skyChart(k, dir) }
          : dir === "up"
            ? { under: (k) => skyChart(k, dir), over: caps }
            : { over: caps },
      body: {
        ...(dir === "left" && {
          under: (k: Kit) => mapTube(k, dir) + skyChart(k, dir),
        }),
        over: (k) =>
          quartermastersCoat(k, dir) + (dir === "up" ? mapTube(k, dir) : ""),
      },
      // From the front it is behind the wings, which are its arms.
      ...(dir === "down" && { backpiece: { over: (k) => mapTube(k, dir) } }),
      flame: { keep: "", over: (k) => quartermastersHat(k, dir) },
    };
  },
};
