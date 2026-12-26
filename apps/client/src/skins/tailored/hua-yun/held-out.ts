import type { Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { ClosedPaw } from "../closed-paw";
import { inPawOut } from "../paw-out";
import type { Kit, TailoredLayers, TailorView } from "../types";

/** Where a stick stands in the paw held out: its top, its foot, the grip. */
export interface OnStick {
  top: Pt;
  foot: Pt;
  paw: Pt;
  wrist: Pt;
}
/** The same place from behind, where the picture turns round whole. */
const turned = ({ top, foot, paw, wrist }: OnStick): OnStick => {
  const over = ([x, y]: Pt): Pt => [+(200 - x).toFixed(1), y];
  return {
    top: over(top),
    foot: over(foot),
    paw: over(paw),
    wrist: over(wrist),
  };
};
/** A thing on a stick, upright in the paw that does not strike. */
export const onStick = (
  view: Pick<TailorView, "dir" | "armsDir">,
  { down, left }: Record<"down" | "left", OnStick>,
  fur: ClosedPaw["fur"],
  held: (k: Kit, at: OnStick) => string,
  size = 0.9,
): TailoredLayers => {
  const dir: RedesignView = view.armsDir,
    at = dir === "up" ? turned(down) : dir === "left" ? left : down,
    { top, foot, paw, wrist } = at;
  const lean = (Math.atan2(top[0] - foot[0], foot[1] - top[1]) * 180) / Math.PI;
  return inPawOut(
    view,
    { fur, at: paw, lean: +lean.toFixed(1), wrist, size },
    (k) => held(k, at),
  );
};
