import type { RedesignView } from "../../../../champion-redesign/registry";
import { line } from "../../../../champion-redesign/kit";
import { HEADS } from "../../../../champion-redesign/plush/base";
import { softBow } from "../../bow";
import type { Kit, TailoredLayers } from "../../types";
import { CREPE, GOLD, INK } from "./cloth";

/**
 * A ribbon of the bib's crepe tied round the head behind its ears: the bow
 * sits on the brow, and the champion's own crystal is what ties it.
 */
const BAND: Record<RedesignView, string> = {
  down: "M58 71Q76 62.6 100 62.6Q124 62.6 142 71",
  left: "M74 63Q98 60 118 64Q130 67 144 77",
  up: "M56 72Q76 80 100 80Q124 80 144 72",
};
const ribbonBand = (d: string) =>
  line(d, INK, 7.4) +
  line(d, CREPE.base, 4.6) +
  line(d, CREPE.light, 1.2, 0.55);
export const ribbon = (dir: RedesignView): TailoredLayers => ({
  head: {
    over: (k: Kit) =>
      k.cut(ribbonBand(BAND[dir]), HEADS[dir === "left" ? "muzzle" : "front"]) +
      (dir === "up"
        ? ""
        : softBow(k, {
            cloth: CREPE,
            edge: GOLD,
            at: dir === "left" ? [79, 62] : [100, 62],
            size: 1.16,
            loops: dir === "left" ? [0.62, 1] : [1, 1],
          })),
  },
});
