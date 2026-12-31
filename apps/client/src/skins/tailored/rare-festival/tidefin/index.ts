import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { hem } from "../../folds";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { openFront } from "../../neon-campus/props/open-front";
import type { Kit, TailoredCostume } from "../../types";
import { CREAM, INK, RED } from "./cloth";
import { tricorn } from "./tricorn";

const SHIRT = cutTo({ hem: 157, wide: [33.4, 32.4] });
/** Broad stripes round it, each with the shade of the knit at its foot. */
const stripes = (on: Drape) =>
  [116, 129, 142]
    .map(
      (v) =>
        flat(on.band(v, v + 6.6), RED.base) +
        line(on.level(v + 6.6), RED.deep, 1, 0.7),
    )
    .join("");
const shirt = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: CREAM,
    ink: INK,
    woven: (_, on) => stripes(on),
    sewnOn: (kit, on) =>
      hem(on.level(156), CREAM, CREAM.base, CREAM.light, 2) +
      (dir === "up"
        ? ""
        : openFront(kit, on, dir, {
            cloth: CREAM,
            inside: RED,
            gap: [
              [104, 0.36],
              [116, 0.2],
              [124, 0.01],
            ],
            edge: CREAM.light,
          })),
  });

/**
 * Tidefin "Corsair": a deckhand's striped shirt with the sleeves cut off, and
 * a tricorn. Its blade stays on its back.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [157, 162], longer: 3.4, level: true },
  dress: ({ dir }) => ({
    body: { over: (k) => shirt(k, dir) },
    flame: { keep: "", over: (k) => tricorn(k, dir) },
  }),
};
