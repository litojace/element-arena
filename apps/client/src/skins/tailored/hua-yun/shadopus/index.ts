import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { CUT } from "../../wa-no-kokoro/shadopus/jacket";
import type { Piece, TailoredCostume } from "../../types";
import { jian } from "../props/jian";
import { tiedOn } from "../tied-on";
import { arms } from "./arms";
import { INK, LEATHER } from "./cloth";
import { behind, hat } from "./hat";
import { robe } from "./robe";

/** The sword across its back, the hilt over the right shoulder. */
const SWORD: Record<RedesignView, { from: Pt; to: Pt }> = {
  down: { from: [40, 97], to: [146, 163] },
  left: { from: [153, 100], to: [116, 164] },
  up: { from: [160, 97], to: [54, 163] },
};
const STRAP = tiedOn(
  "jian",
  [
    [97, 123],
    [104, 132],
    [111, 142],
  ],
  { cloth: LEATHER, ink: INK },
);
const sword =
  (dir: RedesignView): Piece =>
  (k) =>
    slungProp("jian", jian(k, { ...SWORD[dir], ink: INK })) +
    (dir === "up" ? STRAP : "");
/**
 * Shadopus "Xiake": the wandering sword of the old tales, in an ink-blue robe
 * and leather bracers, a veiled bamboo hat low over the brow and a sword with a
 * jade tassel on its back.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: [159, 165] },
  ownRight: true,
  headdress: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      body: {
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) => robe(k, view),
      },
      wings: dir === "up" ? { over: sword(dir) } : { under: sword(dir) },
      head: { under: behind(dir), over: hat(dir) },
    };
  },
};
