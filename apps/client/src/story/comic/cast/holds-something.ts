/**
 * Whether a champion's own look has anything in its hands, for a figure that
 * carries something else (ThingInHand.fillsHands): only then is there a piece
 * to put away (empty-hands.ts, which stops on a look that holds nothing).
 */
import type { CharacterId } from "@arena/shared";
import { rigAssets, type RigAsset } from "../../../animation/assets";

/** How a rig part's art marks the piece it holds. */
const HELD = 'data-held="1"';

/** A texture's drawing, from its base64 address. */
const drawingOf = ({ url }: RigAsset) => atob(url.slice(url.indexOf(",") + 1));

/** The answer for each look, since every pose asks. */
const known = new WeakMap<RigAsset[], boolean>();

export function holdsSomething(champion: CharacterId): boolean {
  const own = rigAssets(champion);
  let holds = known.get(own);
  if (holds === undefined) {
    holds = own.some((a) => drawingOf(a).includes(HELD));
    known.set(own, holds);
  }
  return holds;
}
