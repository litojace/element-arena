import type { CharacterId } from "@arena/shared";
import { ARM_POSES } from "../../champion-redesign/plush/arm-poses";
import type { Spine } from "../../champion-redesign/plush/materials";
import type { ArmPose } from "../../champion-redesign/registry";
import { PYRANDA_ARMS, SUNBARA_ARMS } from "./folded-arms";
import { raisedArm } from "./sleeve";

/** Whose hand a costume draws, and how its arms are drawn. */
export interface Wearer {
  id: CharacterId;
  arms: ArmPose;
}
/** Where along an arm's spine the middle of its paw is. */
const PAW = 3;
const wideOf = (spine: Spine) => 2 * spine[PAW][2];
/** Duskveil has no arm of its own to measure, only a hand in a wide sleeve. */
const DUSKVEIL_HAND = 12.8;

const RESTING: Partial<Record<CharacterId, number>> = {
  ...Object.fromEntries(
    Object.entries(ARM_POSES).map(([id, { front }]) => [
      id,
      wideOf(front.spine),
    ]),
  ),
  pyranda: wideOf(PYRANDA_ARMS.front.spine),
  sunbara: wideOf(SUNBARA_ARMS.front.spine),
  duskveil: DUSKVEIL_HAND,
};
/** How wide a champion's own paw is across, while it holds nothing. */
export const freePawWide = ({ id, arms }: Wearer): number => {
  const resting = RESTING[id];
  if (!resting)
    throw new Error(`freePawWide: ${id} has no paw to close (hand-size.ts)`);
  if (arms === "rest") return resting;
  const size = id === "sunbara" ? SUNBARA_ARMS.raised.size : 1;
  return wideOf(raisedArm([0, 0], 0, 1, 0, size).spine);
};

/**
 * A hand that closes on something is a little wider than one that hangs; a paw
 * that is large already stays as it is, or it reads as a boxing glove. Between
 * the two widths of the free paw the share falls evenly.
 */
export const FIST_OVER_PAW = { ordinary: 1.16, large: 1.04 };
const FROM_WIDE = 15.6,
  TO_WIDE = 17.4;
export const fistOverPaw = (wide: number) => {
  const { ordinary, large } = FIST_OVER_PAW,
    t = Math.min(1, Math.max(0, (wide - FROM_WIDE) / (TO_WIDE - FROM_WIDE)));
  return ordinary + (large - ordinary) * t;
};
/** How wide every hand of this kit is drawn, before it is sized. */
export const DRAWN_WIDE = 16;
/**
 * How large a costume draws a hand of its champion. It follows from the
 * champion alone (owner, 26 Dec 2026: the paw that holds looked small beside
 * the other), so no costume gives its hands a size.
 */
export const handSize = (wearer: Wearer) => {
  const wide = freePawWide(wearer);
  return +((wide * fistOverPaw(wide)) / DRAWN_WIDE).toFixed(3);
};
