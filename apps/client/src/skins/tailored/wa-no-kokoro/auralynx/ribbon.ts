import type { RedesignView } from "../../../../champion-redesign/registry";
import { line } from "../../../../champion-redesign/kit";
import { HEADS } from "../../../../champion-redesign/plush/base";
import { BROW } from "../../../../champion-redesign/plush/brow-edge";
import { softBow } from "../../bow";
import type { Kit, TailoredLayers } from "../../types";
import { CREPE, GOLD, INK } from "./cloth";

/**
 * A ribbon of the bib's crepe tied round the head behind its ears: the bow
 * sits on the brow, and the champion's own crystal is what ties it.
 */
const BAND: Record<RedesignView, string> = {
  down: "M58 71Q76 62.6 100 62.6Q124 62.6 142 71",
  left: "M58 71Q84 60 112 63.6Q128 66 144 77",
  up: "M56 72Q76 80 100 80Q124 80 144 72",
};
/** In profile it is edge on: the near loop narrows, the far one peeks out, and its ends
 * stay clear of the eye. */
const BOW = {
  down: { at: [100, 62], size: 1.16, loops: [1, 1] },
  left: {
    at: [68.6, 64.6],
    size: 1.02,
    loops: [0.36, 0.7],
    turn: BROW.turn - 17,
  },
} as const;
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
            ...BOW[dir],
          })),
  },
});
