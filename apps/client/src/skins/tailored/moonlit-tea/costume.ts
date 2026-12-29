import type { RedesignView } from "../../../champion-redesign/registry";
import type { Fabric } from "../fabric";
import { endingAt, pairOfSleeves, type SleevedArms } from "../pair-of-sleeves";
import type { Kit, TailoredCostume, TailoredLayer } from "../types";
import { obiFall, type Tied } from "./bow";
import { BLEACHED } from "./cloth";
import { sash, type SashRuns } from "./sash";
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
  /**
   * What it carries on its back is under the bow: a shell, a boulder or moss,
   * with the obi run round it, or scales that lie over the obi ("scales").
   */
  overBack?: SashRuns | "scales";
  /**
   * It wears its weapon on its back: from behind the bow lies over that, on the
   * layer that stays with the robe when a paw draws it (creature-profile.ts).
   */
  overWeapon?: boolean;
  pin: (dir: RedesignView) => (k: Kit) => string;
  /** What the champion wears of its own on the head goes for the hairpin. */
  bareHead?: boolean;
  /** Its ears or moss lie over the head, and the hairpin over them. */
  pinOnTop?: boolean;
  /** It has a long tail: from behind the bow's ends fall over its root. */
  endsOverTail?: boolean;
  more?: Partial<Omit<TailoredCostume, "dress">>;
}
/** In profile the bow is past the far edge of what it carries. */
const onItsBack = (
  dir: "up" | "left",
  bow: Tied,
  over: SashRuns | "scales",
  ink: string,
): TailoredLayer => {
  if (over === "scales") return { over: bow(dir) };
  const band = sash(ink, over[dir]);
  return dir === "left"
    ? { under: bow(dir), over: band }
    : { over: (k) => band(k) + bow(dir)(k) };
};
export const teaCostume = (made: TeaCostume): TailoredCostume => {
  const {
      dye,
      ink,
      bow,
      overBack,
      overWeapon,
      pin,
      bareHead,
      pinOnTop,
      endsOverTail,
      more,
    } = made,
    robe = yukata(made),
    sleeves = robeSleeves(dye, ink, made.sleeves, made.arms);
  return {
    ownRight: true,
    ...(endsOverTail && { overTail: obiFall(bow, ink) }),
    ...more,
    dress: (view) => {
      const { dir } = view,
        onRobe = !overBack && !(dir === "up" && overWeapon);
      return {
        ...sleeves(view),
        body: {
          ...(dir === "left" && onRobe && { under: bow(dir) }),
          over: (k) =>
            robe(view)(k) +
            (dir === "up" && onRobe && !endsOverTail ? bow(dir)(k) : ""),
        },
        ...(overBack &&
          dir !== "down" && { wings: onItsBack(dir, bow, overBack, ink) }),
        ...(overWeapon && dir === "up" && { shoulder: { over: bow(dir) } }),
        ...(bareHead || pinOnTop
          ? { flame: { ...(bareHead && { keep: "" }), over: pin(dir) } }
          : { head: { over: pin(dir) } }),
      };
    },
  };
};
