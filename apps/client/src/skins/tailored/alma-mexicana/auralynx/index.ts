import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { softBow } from "../../bow";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { Kit, TailoredCostume } from "../../types";
import { charroHat, charroShade, type CharroHat } from "../props/charro-hat";
import { vihuela, type Vihuela } from "../props/vihuela";
import { BLACK, FELT, GOLD, INK, RED, SILVER, WHITE } from "./cloth";
import { suit, trousers } from "./suit";

const { front, side, far } = ARM_POSES.auralynx;
/** Down to the wrist. */
const LONG = 0.78;
/** Narrow, with white shirt showing past the galoon at the wrist. */
const sleeves = pairOfSleeves(
  {
    fabric: BLACK,
    ink: INK,
    ease: [2.2, 2.4, 2.8],
    cuff: { fabric: WHITE, share: 0.13, line: GOLD.base },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
const HAT: CharroHat = {
  head: "auralynx",
  felt: FELT,
  thread: GOLD,
  silver: SILVER,
  y: 66,
  brim: 26,
  crown: 38,
};
/** Before the belly, its neck to the wearer's left; from behind its head shows. */
const HELD: Record<RedesignView, Omit<Vihuela, "ink">> = {
  down: { at: [92, 146], points: -20, size: 0.98 },
  left: { at: [84, 147], points: 197, size: 0.92, seen: 0.78 },
  up: { at: [108, 146], points: 200, size: 0.98 },
};
const STRAP: Record<RedesignView, readonly Pt[]> = {
  down: [
    [76, 148],
    [80, 130],
    [88, 110],
  ],
  left: [
    [101, 146],
    [104, 130],
    [102, 110],
  ],
  up: [
    [84, 110],
    [100, 130],
    [128, 150],
  ],
};
const strap = (dir: RedesignView) => {
  const d = smooth(STRAP[dir], false);
  return (
    line(d, INK, 5.8) +
    line(d, RED.base, 3.8) +
    `<path d="${d}" fill="none" stroke="${GOLD.light}" stroke-width="1.2" stroke-dasharray="2 2.4"/>`
  );
};
const instrument = (k: Kit, dir: RedesignView) =>
  slungProp("vihuela", vihuela(k, { ...HELD[dir], ink: INK }));

/**
 * Auralynx "Mariachi": a player in the black charro suit, silver clasps down
 * its trousers, a great red moño at the neck, singing to its vihuela.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [159, 163.4], longer: 5, rides: 3 },
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      ...trousers(dir),
      body: {
        // From behind only the vihuela's head shows, past the elbow.
        ...(dir === "up" && { under: (k: Kit) => instrument(k, dir) }),
        over: (k) =>
          suit(k, dir) +
          strap(dir) +
          (dir === "up"
            ? ""
            : softBow(k, {
                cloth: RED,
                edge: GOLD.base,
                at: dir === "left" ? [84, 121] : [100, 121],
                size: dir === "left" ? 0.86 : 1.06,
                loops: dir === "left" ? [0.7, 0.95] : [1, 1],
              }) + instrument(k, dir)),
      },
      head: { over: (k) => charroShade(k, HAT, dir, INK) },
      flame: { over: (k) => charroHat(k, HAT, dir) },
    };
  },
};
