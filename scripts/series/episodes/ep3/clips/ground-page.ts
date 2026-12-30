/** In the page: how all on the floor of a shot stand on it. For
 *  check-ground.mts. */
import type { FontUrls } from "../../../engine/fonts";
import type { Ground } from "../roof/on-ground";
import { openClip } from "./clip-page";

const FPS = 30;
export interface Stands extends Ground {
  frame: number;
}
/** In every `every`th frame. */
export async function groundIn(
  fonts: FontUrls,
  shot: string,
  every: number,
): Promise<Stands[]> {
  // (Scenery is told by its name; it has no roof: the stairs.)
  if (!/^\d+$/.test(shot)) return [];
  const clip = await openClip(fonts, Number(shot)),
    found: Stands[] = [];
  for (let frame = 0; frame < Math.round(clip.seconds * FPS); frame += every) {
    clip.frame(frame / FPS);
    for (const it of clip.grounds()) found.push({ frame, ...it });
  }
  return found;
}
