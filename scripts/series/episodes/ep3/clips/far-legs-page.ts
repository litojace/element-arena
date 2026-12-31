/** In the page: what shows of far legs beside tails all through a shot. For
 *  check-far-legs.mts. */
import type { FontUrls } from "../../../engine/fonts";
import type { FarLegSeen } from "../cast/far-leg";
import { openClip } from "./clip-page";

export interface FarLegAt extends FarLegSeen {
  who: string;
  t: number;
}
/** So many looks a second: an order never changes within a pose. */
const LOOKS = 5;
export async function farLegsIn(
  fonts: FontUrls,
  shot: number,
): Promise<FarLegAt[]> {
  const clip = await openClip(fonts, shot),
    seen: FarLegAt[] = [];
  for (let i = 0; i < Math.ceil(clip.seconds * LOOKS); i++) {
    const t = i / LOOKS;
    clip.stands(t);
    seen.push(...clip.farLegs().map((it) => ({ ...it, t })));
  }
  return seen;
}
