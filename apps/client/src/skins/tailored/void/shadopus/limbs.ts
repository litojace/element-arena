import type { Spine } from "../../../../champion-redesign/plush/materials";
import {
  CURL,
  CURL_UNDER_CLOTH,
  FAR_REACH,
  INNER,
  NEAR_REACH,
  OUTER,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import { lames, tailLames, type Lame } from "../../armor/limbs";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { CHITIN } from "./chitin";
import { harpoon } from "./harpoon";

/**
 * Jointed shell on every arm it has, from the root on; their tips stay bare,
 * to hold with, and for the suckers.
 */
const ARM: readonly Lame[] = [
  { from: 0.02, to: 0.28, ease: [2.4, 3] },
  { from: 0.22, to: 0.44, ease: [2, 2.8], rivet: true },
  { from: 0.38, to: 0.58, ease: [1.6, 2.6], seam: true },
];
const LEG: readonly Lame[] = [
  { from: 0.02, to: 0.34, ease: [2, 2.6] },
  { from: 0.28, to: 0.6, ease: [1.6, 2.4], rivet: true },
];
const TAIL: readonly Lame[] = [
  { from: 0, to: 0.34, ease: [2.2, 2.6] },
  { from: 0.3, to: 0.5, ease: [1.6, 2.2], seam: true },
  { from: 0.46, to: 0.64, ease: [1.4, 2] },
];
const plated = (k: Kit, name: string, spine: Spine, rows: readonly Lame[]) =>
  lames(k, name, spine, rows, CHITIN);
const back = (by: number, spine: Spine): Spine =>
  spine.map(([x, y, r]) => [x + by, y, r]);
/** Its left spines are the right ones turned over, lit as they lie there. */
const over = (spine: Spine): Spine => spine.map(([x, y, r]) => [200 - x, y, r]);
export const limbs = (view: TailorView): TailoredLayers => {
  const side = view.dir === "left",
    by = side ? 2 : 0,
    leg = (name: string, turn: (s: Spine) => Spine) => (k: Kit) =>
      plated(k, `${name}o`, back(by, turn(OUTER)), LEG) +
      plated(k, `${name}i`, back(by, turn(INNER)), LEG);
  const same = (s: Spine) => s;
  // From behind, what it holds is on the other side of the picture.
  const [r, l] = side ? [NEAR_REACH, FAR_REACH] : [REACH, over(REACH)],
    holds = view.dir === "up" ? "armR" : "armL";
  const arms: TailoredLayers = {
    armR: { over: (k) => plated(k, "ar", r, ARM) },
    armL: { over: (k) => plated(k, "al", l, ARM) },
  };
  return {
    ...arms,
    [holds]: { ...arms[holds], under: harpoon(view) },
    legL: { over: leg("ll", over) },
    legR: { over: leg("lr", same) },
    tail: {
      over: (k) =>
        tailLames(
          k,
          view.dir,
          { own: CURL, behind: CURL_UNDER_CLOTH },
          TAIL,
          CHITIN,
        ),
    },
  };
};
