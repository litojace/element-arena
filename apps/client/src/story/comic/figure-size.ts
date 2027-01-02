/**
 * The box a panel's spot sizes a painted figure by. A champion keeps the size
 * its depth gives it, whatever it does (owner, 31 Dec: "ưu tiên kích thước
 * đúng cho tướng"). A spot's height covers a pose's own box, and that box
 * alone would change the champion's size where the pose changes how tall it
 * is: air under it made it smaller, a deeper seat bigger. So:
 *
 * - who floats (floatOf) is as big as on the ground, that much higher;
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
  auralynx: [2.4, 0, 0],
  voltkit: [3.2, 1.4, 2.7],
  cindrake: [3.2, 1.6, 3.9],
  tidefin: [2.2, 1, 2.2],
  lumoth: [2.2, 1, 2.1],
  terradon: [2.4, 1, 2.3],
  coilemur: [2.2, 1, 2.3],
  pyranda: [3, 1.2, 3],
  sunbara: [1.6, 0.8, 1.9],
  astrabun: [2.2, 1, 2.2],
  wombolder: [0.8, -0.4, 1.8],
  pangrove: [1.8, 1, 2.4],
  mossloth: [2, 2, 2.7],
  mystowl: [2.8, 2.6, 3.8],
  halcyra: [3.6, 3.6, 2.8],
  shadopus: [5.6, 1.2, 1],
  glacelle: [5.4, 5.2, 5.1],
  duskveil: [4.6, 2.8, 4.4],
};
/** The same for one who meditates in the air: from the side its legs hang
 *  lower than that seat's did. */
const HUNG: readonly [side: number, front: number, back: number] = [-1, 0, 0];
const VIEW: Record<PoseOrder["facing"], 0 | 1 | 2> = {
  left: 0,
  right: 0,
  down: 1,
  up: 2,
};
/** Turned further than this, it lies: its box is no longer its height. */
const UPRIGHT = 45;

type InTheAir = Pick<PoseOrder, "who" | "tilt" | "pose" | "meditates">;
/** The air under a figure that floats, rig units: its ground is that far
 *  under it. (Lying down or turned over, it lies on its line, and it comes
 *  down to sit, unless it meditates.) */
export const airUnder = ({ who, tilt, pose, meditates }: InTheAir) =>
  isGuest(who) || tilt || (pose === "sit" && !meditates) ? 0 : floatOf(who);

/** How much less there is of it from ground to crown than its spot is for. */
function sank({ who, pose, facing, meditates, tilt = 0 }: PoseOrder) {
  if (pose !== "sit" || isGuest(who) || Math.abs(tilt) > UPRIGHT) return 0;
  return (meditates ? HUNG : SEAT_SANK[who])?.[VIEW[facing]] ?? 0;
}

/** The box of `drawn`, a pose's own, that its spot's height covers. */
export function sizedBox(drawn: PoseBox, order: PoseOrder): PoseBox {
  const air = airUnder(order);
  return {
    ...drawn,
    top: drawn.top + air - sank(order),
    bottom: drawn.bottom + air,
  };
}
