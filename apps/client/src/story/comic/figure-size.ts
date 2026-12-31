/**
 * The box a panel's spot sizes a painted figure by. A champion keeps the size
 * its depth gives it, whatever it does (owner, 31 Dec: "ưu tiên kích thước
 * đúng cho tướng"). A spot's height covers a pose's own box, and that box
 * alone would change the champion's size where the pose changes how tall it
 * is: air under it made it smaller, a deeper seat bigger. So:
 *
 * - who always floats (floatOf) is as big as on the ground, that much higher;
 * - who sits is as big as the story's sitting spots were written for, when a
 *   seat was a little higher (SEAT_SANK);
 * - and who never stands (neverStands) as big as if it stood on its feet.
 */
import type { CharacterId } from "@arena/shared";
import { floatOf, neverStands } from "../../animation/champion-sits";
import { isGuest } from "./cast";
import type { PoseBox, PoseOrder } from "./comic-actors";

/** Rig units less from ground to crown than the sitting spots were written
 *  for: in profile, from the front, from behind. */
const SEAT_SANK: Partial<
  Record<CharacterId, readonly [side: number, front: number, back: number]>
> = {
  auralynx: [1, 0, 0],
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
  mystowl: [2.8, 2.6, 2.8],
  halcyra: [3.6, 3.6, 2.8],
  shadopus: [5.6, 1.2, 1],
  glacelle: [5, 4.8, 4.8],
  duskveil: [4.6, 2.8, 4.4],
};
/** The same for who never stands, in a pose other than a seat: its legs lie
 *  under it, where its feet hung lower (a swing's crystals hang lower yet). */
const OFF_ITS_FEET = 2;
const OFF_ITS_FEET_IN: Partial<Record<PoseOrder["pose"], number>> = {
  victory: 3.6,
  basic: 0,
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

/** How much less there is of it from ground to crown than its spot is for. */
function sank({ who, pose, facing, tilt = 0 }: PoseOrder) {
  if (isGuest(who) || Math.abs(tilt) > UPRIGHT) return 0;
  if (pose === "sit") return SEAT_SANK[who]?.[VIEW[facing]] ?? 0;
  if (!neverStands(who, facing)) return 0;
  return OFF_ITS_FEET_IN[pose] ?? OFF_ITS_FEET;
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
