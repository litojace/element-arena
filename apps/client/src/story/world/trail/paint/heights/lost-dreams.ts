/**
 * The five small dreams that blew off Pillow Port's edge (chapter 4, "Don't
 * Look Down"), together again and afloat: the comic's own bubbles
 * (heights-dream.ts), none touching another, in the box ART_BOXES gives them.
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import {
  DREAM_BOX,
  smallDream,
  type SmallDream,
} from "../../../../comic/scenery/paint/heights-dream";
import type { HeightsLight } from "../../../../comic/scenery/paint/heights-light";

/** Each dream: what it is of, its middle, and how wide across. */
export const LOST_DREAMS: readonly (readonly [
  of: SmallDream,
  x: number,
  y: number,
  across: number,
])[] = [
  ["moon", 190, 62, 122],
  ["stars", 72, 108, 96],
  ["tree", 262, 172, 108],
  ["home", 128, 214, 132],
  ["sheep", 236, 284, 114],
];

export function lostDreams(c: Ctx, light: HeightsLight) {
  for (const [of, x, y, across] of LOST_DREAMS) {
    const k = across / DREAM_BOX.w;
    c.save();
    c.translate(x - across / 2, y - across / 2);
    c.scale(k, k);
    smallDream(c, of, light);
    c.restore();
  }
}
