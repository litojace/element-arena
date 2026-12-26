import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { hangingFrom } from "../../closed-paw";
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
  down: {
    at: [60.5, 138.9],
    wrist: [68.5, 128.4],
    hangs: [52.5, 151.9],
    lean: 7,
  },
  left: { at: [62.8, 140], wrist: [71.8, 129], hangs: [54.8, 153], lean: 7 },
  up: {
    at: [139.5, 138.9],
    wrist: [131.5, 128.4],
    hangs: [147.5, 151.9],
    lean: -7,
  },
};
const SIZE = 0.86;
/**
 * In the paw that never casts: its claws hook over the pillow's edge, the
 * knuckles up.
 */
export const carriedPillow = (view: TailorView): TailoredLayers => {
  const { at, wrist, hangs, lean: tilt } = CARRIED[view.dir];
  const lean = hangingFrom({
    dir: view.dir,
    arm: view.armsDir === "up" ? "armR" : "armL",
  });
  return inPawOut(view, { ...PAW, at, wrist, lean }, (k) =>
    slungProp(
      "pillow",
      group(
        pillow(k),
        `translate(${hangs.join(" ")}) rotate(${tilt}) scale(${SIZE})`,
      ),
    ),
  );
};
