/**
 * The upright picture's camera (README.md here): the previews' director
 * (../../app-store/preview/director.ts) framed for 9:16. record.spec.ts
 * steers the game's camera by it, and cast.ts scores a fight on what it
 * would show.
 */
import type { Spot } from "../../app-store/preview/battle-sim";
import { direct, type Shot } from "../../app-store/preview/director";
import { PART } from "./plan";
import type { Scene } from "./scenes";

/** Room round the fighters in an upright picture, in world units. */
const ROOM = { side: 70, top: 230, bottom: 150 };

/** Each frame's camera; `z` counts from the scene's widest view. */
export const track = (
  { closest, widest, follow }: Scene["camera"],
  where: Spot[][],
): Shot[] =>
  direct(follow ? where.map((now) => now.filter((s) => s.boss)) : where, {
    view: { width: (widest * PART.width) / PART.height, height: widest },
    maxZoom: widest / closest,
    wholeParty: true,
    margin: ROOM,
  });

/** Where a spot is in the picture, as shares of its width and height. */
export function inPicture(
  at: Pick<Spot, "x" | "y">,
  shot: Shot,
  { widest }: Scene["camera"],
) {
  const height = widest / shot.z;
  return {
    x: 0.5 + (at.x - shot.x) / ((height * PART.width) / PART.height),
    y: 0.5 + (at.y - shot.y) / height,
  };
}
