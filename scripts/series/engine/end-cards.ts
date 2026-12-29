/**
 * How every episode ends: the picture stands still, and three words come on
 * it, one at a time in one place, each with its own hit on the very frame it
 * appears; after the last the tune plays its last note.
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
/** The tune's last note, this long after the last hit, and how long it has. */
const NOTE = { after: 0.45, lasts: 1.6 } as const;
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
  const note = goesOn.at + NOTE.after;
  if (ends < note + NOTE.lasts - 1e-6)
    throw new Error(
      `The last card needs until ${note + NOTE.lasts} s: the scene ends at ${ends} s`,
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
      { from: note, to: note + NOTE.lasts, piece: "last-note" },
    ] satisfies MusicCue[],
  };
}
