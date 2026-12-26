import type { Pt } from "../../../../champion-redesign/kit";
import { closedOn, type ClosedPaw } from "../../closed-paw";
import { longStaff } from "../../props/long-staff";
import type { TailoredLayers, TailorView } from "../../types";
import { PAW } from "./cloth";

interface Held {
  foot: Pt;
  tip: Pt;
  /** Where the paw closes, as a part of the way from the foot. */
  grip: number;
}
/** The staff it trains with, its foot on the floor beside it. */
const REST: Record<"front" | "side", Held> = {
  front: { foot: [132.6, 177], tip: [180.6, 64], grip: 0.23 },
  side: { foot: [146, 166], tip: [30, 128], grip: 0.36 },
};
/**
 * A raised arm is drawn hanging and turned out by the rig: held level there it
 * stands upright beside the paw, and in profile it leans ahead of the face.
 */
const RAISED: Record<"front" | "side", Held> = {
  front: { foot: [82, 155], tip: [186, 148], grip: 0.36 },
  side: { foot: [123, 122], tip: [47, 198], grip: 0.41 },
};
const mirrored = ({ foot, tip, grip }: Held): Held => ({
  foot: [200 - foot[0], foot[1]],
  tip: [200 - tip[0], tip[1]],
  grip,
});
const pawOn = (
  { foot: [fx, fy], tip: [tx, ty], grip }: Held,
  raised: boolean,
  out: 1 | -1,
): ClosedPaw => {
  const at: Pt = [
    +(fx + (tx - fx) * grip).toFixed(1),
    +(fy + (ty - fy) * grip).toFixed(1),
  ];
  return {
    ...PAW,
    at,
    lean: +((Math.atan2(ty - fy, tx - fx) * 180) / Math.PI + 90).toFixed(1),
    wrist: raised ? [at[0], at[1] - 14] : [at[0] - out * 3, at[1] - 9],
    size: raised ? 1.3 : 1,
  };
};
export const staff = ({ dir, arms }: TailorView): TailoredLayers => {
  const raised = arms === "raised",
    held = (raised ? RAISED : REST)[dir === "left" ? "side" : "front"];
  if (dir === "left")
    return {
      armR: { under: () => longStaff(held.foot, held.tip, held.grip) },
    };
  const inPaw = dir === "up" ? mirrored(held) : held,
    arm = dir === "up" ? "armL" : "armR";
  return {
    [arm]: closedOn(
      { dir, arm },
      pawOn(inPaw, raised, dir === "up" ? -1 : 1),
      () => longStaff(inPaw.foot, inPaw.tip, inPaw.grip),
    ),
  };
};
