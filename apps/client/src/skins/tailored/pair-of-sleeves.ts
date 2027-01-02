import type { RestingArm } from "../../champion-redesign/plush/arm-rest";
import { UNDER_SHOULDER } from "../../champion-redesign/plush/joints";
import { sewnBeside } from "./armhole";
import { otherArm, raisedArm, sleeved, type SleeveCut } from "./sleeve";
import type { TailoredLayers, TailorView } from "./types";

/** An arm as a sleeve follows it: its spine, and how far down it ends. */
export type SleevedArm = Pick<RestingArm, "spine" | "wrist">;
/** The same arm, its sleeve ending there (0 the shoulder, 1 the toes). */
export const endingAt = (arm: SleevedArm, wrist: number): SleevedArm => ({
  ...arm,
  wrist,
});
/** An arm raised as the shared build draws it (raised-arm.ts). */
export const RAISED = {
  front: raisedArm(UNDER_SHOULDER, 0, 1, 4),
  near: raisedArm([105, 126], 38),
} as const;

/** The arms a garment's sleeves are sewn for, resting unless they say raised. */
export interface SleevedArms {
  /** From the front, the one on the viewer's right. */
  front: SleevedArm;
  /** The other, drawn as if on the right, if it is not the same. */
  left?: SleevedArm;
  /** In profile. */
  near: SleevedArm;
  far?: SleevedArm;
  raised?: { front: SleevedArm; near: SleevedArm };
  /** Raised, they lie over the torso and show their shoulders. */
  overTorso?: boolean;
}
/** Both sleeves of a garment, in every view and pose. */
export const pairOfSleeves =
  (
    cut: SleeveCut,
    {
      front,
      left = front,
      near,
      far,
      raised = RAISED,
      overTorso = false,
    }: SleevedArms,
  ) =>
  ({ dir, arms }: TailorView): TailoredLayers => {
    const up = arms === "raised";
    if (dir === "left")
      return {
        armR: sleeved("near", up ? raised.near : near, cut, "across"),
        ...(far && !up && { armL: sleeved("far", far, cut, "under") }),
      };
    const sewn = sewnBeside(dir, up && overTorso);
    return {
      armR: sleeved("r", up ? raised.front : front, cut, sewn),
      armL: sleeved("l", otherArm(up ? raised.front : left), cut, sewn),
    };
  };
