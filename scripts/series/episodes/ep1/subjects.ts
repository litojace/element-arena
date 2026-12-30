/**
 * What each shot is about, for check-subjects.mts: these are seen whole from
 * here to the next mark. Every cut has a mark of its own; a shot that turns to
 * something else has one more inside it. Seconds of the film.
 */
import type { Subject } from "../../engine/subjects";

export interface SubjectMark {
  at: number;
  shows: readonly Subject[];
  /** Nobody and no box to look for: what is there instead. */
  instead?: string;
}
const ALL = ["voltkit", "pyranda", "mossloth"] as const;

export const SUBJECTS: readonly SubjectMark[] = [
  { at: 0, shows: ["voltkit", "voltkit's feet", "the box", "the label"] },
  // He is thrown out of the picture: the box stays.
  { at: 2.8, shows: ["the box", "the label", "the number"] },
  { at: 3.8, shows: [], instead: "the name's own letters" },
  { at: 4.9, shows: [], instead: "the time card's words, on black" },
  { at: 6.9, shows: [], instead: "the house, coming out of the black" },
  { at: 7, shows: ALL },
  { at: 11.2, shows: ["pyranda"] },
  { at: 15, shows: ["voltkit"] },
  { at: 18.1, shows: ["voltkit", "pyranda"] },
  { at: 19.1, shows: ["voltkit", "pyranda"] },
  { at: 21.8, shows: [], instead: "the door, shaking" },
  // (Pyranda is under the table by now: only the ears are to be seen.)
  { at: 23.1, shows: ["voltkit", "mossloth"] },
  { at: 25.3, shows: [], instead: "the latch" },
  { at: 27.4, shows: [], instead: "the door, opening" },
  { at: 28.9, shows: ["the box", "the label", "the number"] },
  { at: 31.9, shows: ["the box", "the label"] },
  { at: 32.2, shows: ["voltkit", "the box", "the label"] },
  { at: 34.4, shows: ["pyranda", "voltkit", "the box", "the label"] },
  // (He goes off to see what it says; then he steps in again, twice.)
  { at: 36.9, shows: ["voltkit", "the box", "the label"] },
  { at: 37.1, shows: ["the tag"] },
  { at: 38, shows: ["voltkit", "the box", "the tag"] },
  { at: 41.6, shows: ["the number", "voltkit"] },
  { at: 41.75, shows: ["pyranda", "the number", "voltkit"] },
  { at: 44.8, shows: ["voltkit", "the box", "the label", "the number"] },
  { at: 46.2, shows: ["mossloth", "the box"] },
  {
    at: 48.3,
    shows: ["voltkit", "mossloth", "the box", "the label", "the number"],
  },
  { at: 48.5, shows: [...ALL, "the box", "the label", "the number"] },
  { at: 51.6, shows: [], instead: "the window, and the way down from it" },
  { at: 55.2, shows: [...ALL, "the box", "the label"] },
  { at: 59.1, shows: ["mossloth", "voltkit", "the box", "the label"] },
  { at: 61.7, shows: [...ALL, "the box", "the label"] },
  { at: 62.6, shows: [], instead: "the dark, and eyes in it" },
  { at: 66.5, shows: ["voltkit"] },
  {
    at: 68.9,
    shows: ["mossloth", "the box", "the label", "the number", "the tag"],
  },
  { at: 75.7, shows: [], instead: "a ball of fur, its flame, and a nut" },
  { at: 80.8, shows: ["voltkit", "the box", "the label"] },
  // (He is still a ball: he comes out of his tail.)
  { at: 85.2, shows: ["voltkit", "the box"] },
  { at: 85.4, shows: ["pyranda", "voltkit", "the box"] },
  { at: 88.1, shows: ["voltkit", "the box", "the label"] },
  { at: 90.4, shows: [], instead: "a leaf, a drop and its ring" },
  { at: 93, shows: [], instead: "that ring, opening" },
  // (On a head it is between the ears: the near one covers its label.)
  { at: 93.9, shows: [...ALL, "the number", "the near ear"] },
  { at: 95.8, shows: ["mossloth"] },
  { at: 97.6, shows: [], instead: "Voltkit, gliding past in front" },
  { at: 98, shows: ["mossloth"] },
  { at: 98.4, shows: ["voltkit", "the number", "the near ear"] },
  { at: 101, shows: ["voltkit", "the number", "the near ear"] },
  // (Turning round, toward us: an ear at each side of it.)
  { at: 104.3, shows: ["voltkit", "the number"] },
  { at: 104.6, shows: ["voltkit", "the number", "the near ear"] },
  { at: 105.2, shows: ["voltkit"] },
  { at: 109.4, shows: ["mossloth"] },
  { at: 116.1, shows: ["voltkit", "pyranda", "the box", "the label"] },
  { at: 121.4, shows: ["voltkit", "the box", "the label"] },
  { at: 125.2, shows: [], instead: "one foot of Mossloth's" },
  { at: 127.6, shows: [...ALL, "the number", "the near ear"] },
  { at: 130.5, shows: [...ALL, "the box", "the number"] },
  { at: 132.2, shows: ["the box", "the label", "the number"] },
  { at: 135.1, shows: [], instead: "the fire going out" },
  { at: 136.2, shows: ["the box", "the label", "the number"] },
  { at: 137, shows: ["voltkit", "pyranda", "the number"] },
  { at: 143.8, shows: ["the box", "the label", "the number"] },
  { at: 144.9, shows: ["voltkit", "pyranda", "the number"] },
  { at: 148.3, shows: ["mossloth"] },
  { at: 150.2, shows: [...ALL, "the number"] },
  { at: 151.1, shows: ["pyranda", "the box", "the number"] },
  { at: 153.8, shows: [...ALL, "the box", "the number"] },
  { at: 163, shows: ["the box", "the label", "the number"] },
  { at: 164.2, shows: [...ALL, "the box", "the number"] },
];

/** So much of a subject is seen, at least; and the one place where it is a hair
 *  less, looked at up close and left so. */
const SHOWN = 0.9;
const NEARLY_WHOLE = [
  // Pyranda's chin lies over the top edge of the 0; it reads as 10 all through.
  { subject: "the number", from: 49.2, to: 50.8, shown: 0.88 },
] as const;
export const leastShown = (subject: Subject, t: number) =>
  NEARLY_WHOLE.find(
    (it) => it.subject === subject && t >= it.from && t <= it.to,
  )?.shown ?? SHOWN;
