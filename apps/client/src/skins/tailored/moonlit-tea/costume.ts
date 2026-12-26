import type { RedesignView } from "../../../champion-redesign/registry";
import type { Fabric } from "../fabric";
import { endingAt, pairOfSleeves, type SleevedArms } from "../pair-of-sleeves";
import type { Kit, TailoredCostume } from "../types";
import type { Tied } from "./bow";
import { BLEACHED } from "./cloth";
import { yukata, type Yukata } from "./yukata";

/** How wide the sleeves hang, at the shoulder, the elbow and the open end. */
export const SLEEVES = {
  wide: { ease: [2.6, 4.8, 8.6], long: 0.62 },
  short: { ease: [2.8, 4.4, 6], long: 0.5 },
  long: { ease: [2.6, 4, 6.4], long: 0.74 },
} as const;
export type SleeveStyle = (typeof SLEEVES)[keyof typeof SLEEVES];

export const robeSleeves = (
  dye: Fabric,
  ink: string,
  { ease, long }: SleeveStyle,
  { front, left, near, far }: SleevedArms,
) =>
  pairOfSleeves(
    {
      fabric: dye,
      ink,
      ease,
      // Its own cloth turned under, the bleached inside showing as a line.
      cuff: { fabric: dye, share: 0.13, line: BLEACHED },
      bow: 3.6,
      crush: 0.55,
    },
    {
      front: endingAt(front, long),
      ...(left && { left: endingAt(left, long) }),
      near: endingAt(near, long),
      ...(far && { far: endingAt(far, long) }),
    },
  );
/** One costume of the set, on a body with two plain arms. */
export interface TeaCostume extends Yukata {
  sleeves: SleeveStyle;
  arms: SleevedArms;
  bow: Tied;
  pin: (dir: RedesignView) => (k: Kit) => string;
  /** What the champion wears of its own on the head goes for the hairpin. */
  bareHead?: boolean;
  more?: Partial<Omit<TailoredCostume, "dress">>;
}
export const teaCostume = (made: TeaCostume): TailoredCostume => {
  const { dye, ink, bow, pin, bareHead, more } = made,
    robe = yukata(made),
    sleeves = robeSleeves(dye, ink, made.sleeves, made.arms);
  return {
    ownRight: true,
    ...more,
    dress: (view) => {
      const { dir } = view;
      return {
        ...sleeves(view),
        body: {
          ...(dir === "left" && { under: bow(dir) }),
          over: (k) => robe(view)(k) + (dir === "up" ? bow(dir)(k) : ""),
        },
        ...(bareHead
          ? { flame: { keep: "", over: pin(dir) } }
          : { head: { over: pin(dir) } }),
      };
    },
  };
};
