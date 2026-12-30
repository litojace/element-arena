/** In the page: what moves on the floor under whoever rests in a shot. For
 *  check-breath.mts. */
import type { FontUrls } from "../../../engine/fonts";
import { FPS } from "../../../engine/scene";
import { RIG_TALL } from "../../../engine/studio";
import { lands } from "../../ep2/kitchen/lens";
import { openClip } from "./clip-page";
import { movedAtRest, stance, type Moved, type SpotSeen } from "./stays-put";

/** In pixels of the film, however the camera goes meanwhile. */
export async function movedIn(fonts: FontUrls, shot: number): Promise<Moved[]> {
  const clip = await openClip(fonts, shot),
    seen: SpotSeen[] = [],
    stances = new Map<string, string>();
  for (let frame = 0; frame < Math.round(clip.seconds * FPS); frame++) {
    const t = frame / FPS,
      lens = clip.lensAt(t),
      told = clip.told(t);
    for (const { who, rests } of clip.poses(t)) {
      const it = told.find(({ id }) => id === who);
      if (!it) continue;
      stances.set(`${who} ${frame}`, stance(it));
      const size = lands(lens, it.at).size / RIG_TALL;
      for (const { spot, x, y } of rests)
        seen.push({ frame, who, spot, x, y, size });
    }
  }
  return movedAtRest(seen, (who, frame) => stances.get(`${who} ${frame}`)!);
}
