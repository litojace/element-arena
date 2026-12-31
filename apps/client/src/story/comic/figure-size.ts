/**
 * The box a panel's spot sizes a painted figure by. A champion keeps the size
 * its depth gives it, whatever it does (owner, 31 Dec: "ưu tiên kích thước
 * đúng cho tướng"). A spot's height covers a pose's own box, and that box
 * alone would change the champion's size where the pose changes how tall it
 * is: air under it made it smaller, a deeper seat bigger. So:
 *
 * - who always floats (floatOf) is as big as on the ground, that much higher;
 * - who sits is as big as the story's sitting spots were written for, when a
 *   seat was a little higher (SEAT_SANK).
 */
import type { CharacterId } from "@arena/shared";
import { floatOf } from "../../animation/champion-sits";
import { isGuest } from "./cast";
import type { PoseBox, PoseOrder } from "./comic-actors";

/** Rig units less from ground to crown than the sitting spots were written
 *  for: in profile, from the front, from behind. */
const SEAT_SANK: Partial<
  Record<CharacterId, readonly [side: number, front: number, back: number]>
> = {
  voltkit: [3.2, 1.4, 2.4],
  cindrake: [3.2, 1.6, 3.2],
  tidefin: [1.2, 1, 1.8],
  lumoth: [2.2, 1, 1.8],
  terradon: [2, 1, 1.6],
  coilemur: [2.2, 1, 2],
  pyranda: [3, 1.2, 2.6],
  sunbara: [2, 1.4, 1.6],
  astrabun: [2.2, 1, 1.8],
  wombolder: [0.8, 0.2, 0.2],
  pangrove: [1.8, 1, 2],
  mossloth: [2, 2, 2.4],
};
const VIEW: Record<PoseOrder["facing"], 0 | 1 | 2> = {
  left: 0,
  right: 0,
  down: 1,
  up: 2,
};
/** Turned further than this, it lies: its box is no longer its height. */
const UPRIGHT = 45;

/** The air under a figure that always floats, rig units: its ground is that
 *  far under it. (Lying down or turned over, it lies on its line.) */
export const airUnder = ({ who, tilt }: Pick<PoseOrder, "who" | "tilt">) =>
  isGuest(who) || tilt ? 0 : floatOf(who);

function seatSank({ who, pose, facing, tilt = 0 }: PoseOrder) {
  if (pose !== "sit" || isGuest(who) || Math.abs(tilt) > UPRIGHT) return 0;
  return SEAT_SANK[who]?.[VIEW[facing]] ?? 0;
}

/** The box of `drawn`, a pose's own, that its spot's height covers. */
export function sizedBox(drawn: PoseBox, order: PoseOrder): PoseBox {
  const air = airUnder(order);
  return {
    ...drawn,
    top: drawn.top + air - seatSank(order),
    bottom: drawn.bottom + air,
  };
}
