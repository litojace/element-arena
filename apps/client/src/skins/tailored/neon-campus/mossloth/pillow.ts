import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { gripOf } from "../../closed-paw";
import { clothFill } from "../../fabric";
import { inPawOut } from "../../paw-out";
import { star } from "../../stars-stripes/props/star";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { LINEN, MOON, PAW, PIPING } from "./cloth";
import { softLight } from "../props/soft-light";

/** A plump pillow standing round (0, 0), a moon and a star sewn on it. */
const SHAPE =
  "M-15 -20Q0 -16.4 15 -20Q19 -20.6 18 -16Q14.4 0 18 16Q19 20.6 15 20Q0 16.4 -15 20Q-19 20.6 -18 16Q-14.4 0 -18 -16Q-19 -20.6 -15 -20Z";
const pillow = (k: Kit) =>
  k.form(
    SHAPE,
    clothFill(k, "pillow", LINEN, [-15, -16, 16, 18]),
    `<path d="${SHAPE}" fill="none" stroke="${PIPING}" stroke-width="5"/>` +
      line(
        "M-12 -15L-9 -11M12 -15L9 -11M-12 15L-9 11M12 15L9 11",
        LINEN.deep,
        1.4,
      ) +
      softLight(k, [0, 0, 19], "#fffbe0") +
      flat(
        "M-6.4 -10.6Q1.6 -8 1.4 -1Q1 6 -7 6.6Q-1 11.6 5.4 6Q11 .4 6.6 -6.4Q1.4 -13 -6.4 -10.6Z",
        MOON,
      ) +
      group(flat(star(3.4), MOON), "translate(-6.6 -2)"),
  );
/** Carried by its top edge, near the corner by the body. */
interface Carried {
  /** The middle of the paw, on that edge. */
  at: Pt;
  wrist: Pt;
  /** The middle of the pillow that hangs from it, and its lean. */
  hangs: Pt;
  lean: number;
}
const CARRIED: Record<RedesignView, Carried> = {
  down: { at: [54, 144], wrist: [64, 138], hangs: [46, 157], lean: 7 },
  left: { at: [57, 145], wrist: [66.5, 138], hangs: [49, 158], lean: 7 },
  up: { at: [146, 144], wrist: [136, 138], hangs: [154, 157], lean: -7 },
};
const SIZE = 0.86;
/**
 * In the paw that never casts: its claws hook over the pillow's edge, the
 * knuckles up.
 */
export const carriedPillow = (view: TailorView): TailoredLayers => {
  const { at, wrist, hangs, lean } = CARRIED[view.dir];
  const { knuckles } = gripOf({
    dir: view.dir,
    arm: view.armsDir === "up" ? "armR" : "armL",
  });
  return inPawOut(view, { ...PAW, at, wrist, lean: -90 * knuckles }, (k) =>
    slungProp(
      "pillow",
      group(
        pillow(k),
        `translate(${hangs.join(" ")}) rotate(${lean}) scale(${SIZE})`,
      ),
    ),
  );
};
