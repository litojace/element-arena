import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { backCloth, type BackCloth } from "../../back-cloth";
import { bagSleeves, type Bags } from "../../bag-sleeves";
import type { Kit, TailoredCostume } from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { stripe } from "../props/suit";
import { GOLD, INK, ORANGE, SHADE, TERRA } from "./cloth";
import { suit } from "./suit";
import { ringedYuzu } from "./ringed-yuzu";

const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, GOLD.deep, 7.4, 0.8) +
    line(d, GOLD.base, 5.4) +
    line(d, GOLD.light, 1.4)
  );
};
/** Sleeve and suit are one cloth: the line by the paw ends at the cuff. */
const { front, near } = SHORT_BAGS;
const BAGS: Bags = {
  ...SHORT_BAGS,
  front: { ...front, ends: [] },
  near: { ...near, ends: near.ends.slice(0, 1) },
};
const sleeves = bagSleeves({
  bags: BAGS,
  raised: {
    fabric: TERRA,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: GOLD, share: 0.16, line: GOLD.light },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
/** Its hem in each view, over the hips. */
const HEM = {
  up: "M55 150Q78 157 100 157Q122 157 145 150",
  left: "M161 148Q148 158 128 158",
};
const CAPE: BackCloth = {
  cloth: ORANGE,
  cut: {
    up: "M72 114Q100 124 128 114Q142 130 148 153Q124 161 100 161Q76 161 52 153Q58 130 72 114Z",
    left: "M112 112Q130 110 140 120Q154 134 165 150Q150 163 127 162Q117 138 112 112Z",
  },
  worked: (dir) => stripe(HEM[dir], GOLD, 2.6),
};
const dressed = (k: Kit, dir: RedesignView) =>
  suit(k, dir) + (dir === "down" ? "" : backCloth(k, "cape", dir, CAPE));

/**
 * Sunbara "Solar Flare": calm as noon, in a terracotta suit and a short orange
 * cape, its yuzu in one smooth ring of gold.
 */
export const SUNBARA: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) => dressed(k, dir),
      },
      flame: { keep: "", over: (k) => ringedYuzu(k, dir) },
      // In profile its far ear stands right under the yuzu, like a bump.
      ...(dir === "left" && { earFar: { keep: "" } }),
    };
  },
};
