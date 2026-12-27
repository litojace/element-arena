/** What every comic of chapter 2, "Tide's Out", has in common. */
import type { MessageKey } from "../../../i18n";
import type { Comic, ComicPage, ComicPlace, ThingInHand } from "../comic-types";

/**
 * Each comic's own title, in the order they come: over its pages, on its stop
 * and in the Notebook's list, before it is read. So none gives its page away.
 */
const TITLES = {
  opening: "story.ch2.title",
  pearls: "story.ch2.pearls.title",
  wreck: "story.ch2.wreck.title",
  roof: "story.ch2.roof.title",
  "roof-clear": "story.ch2.roofClear.title",
  slide: "story.ch2.slide.title",
  rules: "story.ch2.rules.title",
  ice: "story.ch2.ice.title",
  reeds: "story.ch2.reeds.title",
  came: "story.ch2.came.title",
  stuck: "story.ch2.stuck.title",
  marsh: "story.ch2.marsh.title",
  practice: "story.ch2.practice.title",
  idol: "story.ch2.idol.title",
  ending: "story.ch2.ending.title",
} satisfies Record<string, MessageKey>;

export const chapter2 = (
  id: keyof typeof TITLES,
  place: ComicPlace,
  pages: ComicPage[],
): Comic => ({
  id: `ch2.${id}`,
  place,
  element: "water",
  kicker: "story.ch2.kicker",
  title: TITLES[id],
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
