/** What every comic of chapter 2, "Tide's Out", has in common. */
import type { Comic, ComicPage, ComicPlace, ThingInHand } from "../comic-types";

export const chapter2 = (
  id: string,
  place: ComicPlace,
  pages: ComicPage[],
): Comic => ({
  id: `ch2.${id}`,
  place,
  element: "water",
  kicker: "story.ch2.kicker",
  title: "story.ch2.title",
  pages,
});

/**
 * The royal order from Pillarfoot's well, damp, under your arm: until
 * Tidefin takes it (its first page), then under Tidefin's, on every page up
 * to the king's own "sorry" (chapter-2-tide-back.ts), when it is no use.
 */
export const ORDER_UNDER_ARM: ThingInHand = {
  picture: "shallows-order",
  x: 17,
  up: -6,
  width: 40,
  tilt: -10,
  tucked: true,
  fillsHands: true,
};
/** The same scroll across its chest, for someone who shows they have it. */
export const ORDER_ON_CHEST: ThingInHand = {
  ...ORDER_UNDER_ARM,
  x: 14,
  tilt: -20,
};
/** Held up to the light, to look at the seal: its foot is under the arm. */
export const ORDER_HELD_UP: ThingInHand = {
  ...ORDER_UNDER_ARM,
  x: 21,
  up: 0,
  tilt: -36,
};
