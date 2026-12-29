/** In the page: one of the clips in tries.ts. For film-clip.mts. */
import type { FontUrls } from "../../../engine/fonts";
import { openScene } from "./open-scene";
import { CLIPS, type ClipName } from "./tries";

export function openClip(fonts: FontUrls, name: ClipName) {
  if (!(name in CLIPS))
    throw new Error(`No clip "${name}": ${Object.keys(CLIPS).join(", ")}`);
  return openScene(fonts, CLIPS[name]);
}
