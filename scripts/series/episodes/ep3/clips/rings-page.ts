/** In the page: the rain's rings on the floor all through a shot. For
 *  check-rings.mts. */
import type { FontUrls } from "../../../engine/fonts";
import { openClip } from "./clip-page";
import type { RingsSeen } from "./rings-in";

export interface RingsAt extends RingsSeen {
  t: number;
}
/** So many looks a second: a ring lasts 0.42 s. */
const LOOKS = 2;
export async function ringsOf(
  fonts: FontUrls,
  shot: number,
): Promise<RingsAt[]> {
  const clip = await openClip(fonts, shot);
  return Array.from({ length: Math.ceil(clip.seconds * LOOKS) }, (_, i) => ({
    t: i / LOOKS,
    ...clip.rings(i / LOOKS),
  }));
}
