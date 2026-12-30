/**
 * How every episode ends: the picture stands still, and three words come on
 * it, one at a time in one place, each with its own hit on the very frame it
 * appears; after the last comes the series' signature, the whole tune, four notes
 * in the knock's rhythm, and the last word stays until it has rung out (the
 * owner, 29 Dec: an episode ends on the tune, not on one note of it).
 */
import type { Caption } from "./captions";
import type { MusicCue, Sound } from "./scene";

export type CardSound = "card-small" | "card-asks" | "card-no" | "card-goes-on";
/** Each sound begins with a breath, so long before its hit, in seconds. */
export const CARD_BREATH: Record<CardSound, number> = {
  "card-small": 0.2,
  "card-asks": 0.4,
  "card-no": 0.35,
  "card-goes-on": 0.55,
};
/** The sound whose hit falls on `at`. */
export const cardSound = (kind: CardSound, at: number, loud = 1): Sound => ({
  ...{ kind, loud },
  at: at - CARD_BREATH[kind],
});
/** One word gives way to the next with a breath between. */
const BETWEEN = 0.1;
/** Each of the first two stands at least so long, from the frame it comes to the
 *  frame it goes (the owner, 30 Dec: they went by too quickly to be read). */
export const STANDS = 1.7;
/** The tune, once the last hit has died enough for its first note to be heard
 *  clean, and how long it has: its last note rings out to nothing. */
export const TUNE = { after: 0.7, lasts: 2.8 } as const;
interface Card {
  text: string;
  at: number;
}
export function endCards(
  cards: { asks: Card; no: Card; goesOn: Card },
  ends: number,
  y: number,
) {
  const { asks, no, goesOn } = cards;
  const word = ({ text, at }: Card, to: number): Caption => ({
    ...{ text, from: at, to, y },
    sound: { x: 540, size: 112, tilt: 0 },
  });
  for (const [card, next] of [
    [asks, no],
    [no, goesOn],
  ]) {
    const stands = next.at - BETWEEN - card.at;
    if (stands < STANDS - 1e-6)
      throw new Error(
        `The card "${card.text}" stands ${stands.toFixed(2)} s: it needs ${STANDS} s to be read`,
      );
  }
  const tune = goesOn.at + TUNE.after;
  if (ends < tune + TUNE.lasts - 1e-6)
    throw new Error(
      `The last card needs until ${tune + TUNE.lasts} s: the scene ends at ${ends} s`,
    );
  return {
    soundWords: [
      word(asks, no.at - BETWEEN),
      word(no, goesOn.at - BETWEEN),
      { ...word(goesOn, ends), stays: true },
    ],
    sounds: [
      cardSound("card-asks", asks.at),
      cardSound("card-no", no.at),
      cardSound("card-goes-on", goesOn.at),
    ],
    music: [
      { from: tune, to: tune + TUNE.lasts, piece: "tune-ends" },
    ] satisfies MusicCue[],
  };
}
