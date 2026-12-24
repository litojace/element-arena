/**
 * The seven Keepers' pictures, hung along the thread of the Hum where
 * "Previously" hangs their lights (hum-lights.ts): where each card is in the
 * frame, and where its Keeper stands in it. The painter
 * (paint/seven-cards.ts) and the comic (chapters/finale-leaned-in.ts) both
 * read it.
 */
import { KEEPER_LIGHTS, lightAt } from "./hum-lights";
import { FRAME } from "./vale-frame";

export const CARD = { w: 256, h: 330, edge: 15 } as const;
/** The whole of the seven, and the thread between them, in the frame. */
export const CARDS_BOX = { x: 700, y: 320, w: 2200, h: 540 } as const;

/** Card `i`'s middle, 0 for chapter 1's Keeper. */
export const cardAt = (i: number) => {
  const { x, y } = lightAt(i);
  return { x, y: y + 6 };
};
/** The ground in a card, from its middle down. */
export const CARD_GROUND = CARD.h * 0.33;

/** Where a Keeper's feet are in its card, in percent of the frame. */
export const inCard = (i: number) => {
  const { x, y } = cardAt(i);
  return {
    x: (100 * x) / FRAME.w,
    bottom: 100 * (1 - (y + CARD_GROUND) / FRAME.h),
  };
};
export const CARDS = KEEPER_LIGHTS;
