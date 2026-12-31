/** What the picture shows of a far leg, beside a tail that grows between the
 *  two (the owner, 30 Dec): counted on the figure's own sheet. */
import { hasTail } from "../../../engine/tail-art";
import type { Actor } from "./roof-actors";

/** Whoever has a tail that a leg could cross: those the film bends, and
 *  Coilemur's coil. */
export const legsBesideTail = (id: Actor["id"]) =>
  hasTail(id) || id === "coilemur";

export interface FarLegSeen {
  /** Its pixels that lie over the tail: none, the tail is nearer to us. */
  overTail: number;
  /** Its pixels that show at all, where no tail is. */
  shows: number;
}
/** So much has to change for a pixel to be another. */
const OTHER = 24,
  SOLID = 250;
/** From three pictures of one size: with that leg, without it, and the tail
 *  alone. */
export function farLegIn(
  whole: Uint8ClampedArray,
  without: Uint8ClampedArray,
  tail: Uint8ClampedArray,
): FarLegSeen {
  const seen: FarLegSeen = { overTail: 0, shows: 0 };
  for (let i = 0; i < whole.length; i += 4) {
    let differs = false;
    for (let k = i; k < i + 4 && !differs; k++)
      differs = Math.abs(whole[k] - without[k]) > OTHER;
    if (!differs) continue;
    if (tail[i + 3] >= SOLID) seen.overTail++;
    else seen.shows++;
  }
  return seen;
}
