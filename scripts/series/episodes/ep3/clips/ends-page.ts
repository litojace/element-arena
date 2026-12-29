/** In the page: the arms that end in sight in a shot. For check-ends.mts. */
import type { FontUrls } from "../../../engine/fonts";
import { CLIPS } from "./all";
import { openClip } from "./clip-page";

export const moving = () => CLIPS.map(({ shot }) => shot.shot);
/** At `looks` moments a second. */
export async function endsIn(fonts: FontUrls, shot: number, looks: number) {
  const clip = await openClip(fonts, shot);
  return Array.from({ length: Math.ceil(clip.seconds * looks) }, (_, i) => {
    const t = i / looks;
    clip.frame(t);
    return { t, ends: clip.ends() };
  });
}
