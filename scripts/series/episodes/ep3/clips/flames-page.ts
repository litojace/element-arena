/** In the page: how Pyranda's flame burns all through a shot. For
 *  check-flames.mts. */
import type { FontUrls } from "../../../engine/fonts";
import { FPS } from "../../../engine/scene";
import { lands } from "../../ep2/kitchen/lens";
import { openClip } from "./clip-page";
import type { FlameSeen } from "./burns-upright";

export async function flamesIn(
  fonts: FontUrls,
  shot: number,
): Promise<FlameSeen[]> {
  const clip = await openClip(fonts, shot),
    seen: FlameSeen[] = [];
  for (let frame = 0; frame < Math.round(clip.seconds * FPS); frame++) {
    const t = frame / FPS,
      lens = clip.lensAt(t);
    for (const { who, flame } of clip.poses(t)) {
      if (!flame) continue;
      const { leans, tall, pace } = flame,
        { at } = clip.told(t).find(({ id }) => id === who)!;
      seen.push({
        ...{ frame, leans, goes: pace.right },
        tall: tall * lands(lens, at).size,
      });
    }
  }
  return seen;
}
