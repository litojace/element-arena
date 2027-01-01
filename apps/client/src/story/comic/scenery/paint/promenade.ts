/**
 * The lights laid over Prism Promenade (docs/story-scenery.md; chapter 5's
 * backdrops), painted by scripts/story-paint at the Vale's frame. The places
 * themselves are modeled in scripts/comic-blender.
 *
 * - `promenade-haze`: the light hanging in the air under the roof, calm
 *   enough to read a caption on;
 * - `promenade-lamp-glow`: the light of the lamp Lumoth can't pass;
 * - `promenade-night-light`: one small light over the peaks.
 */
import { PROMENADE_BOXES } from "../promenade-places";
import { lampGlow } from "./promenade-close";
import { highLight } from "./promenade-terrace";
import { roofHaze } from "./promenade-haze";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

/** Something drawn to its own box in the frame. */
const inBox = (
  { w, h }: { w: number; h: number },
  paint: ScenePicture["paint"],
): ScenePicture => ({ w, h, scale: DEN_SCALE, paint });

export const PROMENADE_SET = {
  id: "promenade",
  pictures: {
    "promenade-haze": inBox(PROMENADE_BOXES.haze, roofHaze),
    "promenade-lamp-glow": inBox(PROMENADE_BOXES.lampGlow, lampGlow),
    "promenade-night-light": inBox(PROMENADE_BOXES.highLight, highLight),
  },
} satisfies ScenerySet;
