// The names of the story's faces on Cragmuff's comics page
// (art/story-faces.ts), and which of them looks where.
import { STORY_MOODS, type Gaze } from "../../art/story-faces";

/** Whether a piece of his story page is one of these faces, by its name: a
 *  sticker has none (story/stickers/paint/keeper-figure.ts). */
export const isStoryFace = (name: string) =>
  /^eyes_\d_\w+@/.test(name) ||
  STORY_MOODS.some((mood) => name.endsWith(`_${mood}`));

export const eyesName = (view: number, face: string) => `eyes_${view}_${face}`;

/** The name of the eyes that look `gaze` (on the reader's screen), after
 *  `eyes_<view>_`. `mirrored`: he is drawn turned over. */
export function gazing(
  face: string,
  gaze: Gaze | undefined,
  mirrored: boolean,
) {
  const across = gaze?.split("-").at(-1);
  if (across !== "left" && across !== "right") return face;
  const turned = across === "left" ? "right" : "left";
  return `${face}@${mirrored ? turned : across}`;
}
