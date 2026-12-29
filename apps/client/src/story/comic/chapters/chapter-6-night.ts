/**
 * What chapter 6's two closing comics share (chapter-6-festival.ts and
 * chapter-6-promise.ts): the wishes going up, and the village looking up.
 */
import type { ComicActor, PictureProp } from "../comic-types";

/** One wish on its way up, lit at `at`: how small and high it ends. */
export const wish = (
  x: number,
  bottom: number,
  height: number,
  at: number,
): PictureProp => ({
  picture: "festival-lantern-lit",
  spot: { x, bottom, height },
  at,
  over: 500,
  slide: { from: { x: 0, y: 34 + height }, at, ms: 5600 - at },
});
/** Someone of the village, looking up from the square. */
export const looksUp = (
  who: ComicActor["who"],
  x: number,
  bottom: number,
  height: number,
  facing: ComicActor["facing"],
): ComicActor => ({
  who,
  pose: "idle",
  facing,
  mood: "happy",
  spot: { x, bottom, height },
});
