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
  { at: 32.7, shows: ["the box", "the label"] },
  { at: 33, shows: ["voltkit", "the box", "the label"] },
  { at: 35.2, shows: ["pyranda", "voltkit", "the box", "the label"] },
  // (He goes off to see what it says; then he steps in again, twice.)
  { at: 37.7, shows: ["voltkit", "the box", "the label"] },
  { at: 37.9, shows: ["the tag"] },
  { at: 38.8, shows: ["voltkit", "the box", "the tag"] },
  { at: 42.4, shows: ["the number", "voltkit"] },
  { at: 42.55, shows: ["pyranda", "the number", "voltkit"] },
  { at: 45.6, shows: ["voltkit", "the box", "the label", "the number"] },
  { at: 47, shows: ["mossloth", "the box"] },
  {
    at: 49.1,
    shows: ["voltkit", "mossloth", "the box", "the label", "the number"],
  },
  { at: 49.3, shows: [...ALL, "the box", "the label", "the number"] },
  { at: 52.4, shows: [], instead: "the window, and the way down from it" },
  { at: 56, shows: [...ALL, "the box", "the label"] },
  { at: 59.9, shows: ["mossloth", "voltkit", "the box", "the label"] },
  { at: 62.5, shows: [...ALL, "the box", "the label"] },
  { at: 63.4, shows: [], instead: "the dark, and eyes in it" },
  { at: 67.3, shows: ["voltkit"] },
  {
    at: 69.7,
    shows: ["mossloth", "the box", "the label", "the number", "the tag"],
  },
  { at: 76.5, shows: [], instead: "a ball of fur, its flame, and a nut" },
  { at: 81.6, shows: ["voltkit", "the box", "the label"] },
  // (He is still a ball: he comes out of his tail.)
  { at: 86, shows: ["voltkit", "the box"] },
  { at: 86.2, shows: ["pyranda", "voltkit", "the box"] },
  { at: 88.9, shows: ["voltkit", "the box", "the label"] },
  { at: 91.2, shows: [], instead: "a leaf, a drop and its ring" },
  { at: 93.8, shows: [], instead: "that ring, opening" },
  // (On a head it is between the ears: the near one covers its label.)
  { at: 94.7, shows: [...ALL, "the number", "the near ear"] },
  { at: 96.6, shows: ["mossloth"] },
  { at: 98.4, shows: [], instead: "Voltkit, gliding past in front" },
  { at: 98.8, shows: ["mossloth"] },
  { at: 99.2, shows: ["voltkit", "the number", "the near ear"] },
  { at: 101.8, shows: ["voltkit", "the number", "the near ear"] },
  // (Turning round, toward us: an ear at each side of it.)
  { at: 105.1, shows: ["voltkit", "the number"] },
  { at: 105.4, shows: ["voltkit", "the number", "the near ear"] },
  { at: 106, shows: ["voltkit"] },
  { at: 110.2, shows: ["mossloth"] },
  { at: 116.9, shows: ["voltkit", "pyranda", "the box", "the label"] },
  { at: 122.2, shows: ["voltkit", "the box", "the label"] },
  { at: 126, shows: [], instead: "one foot of Mossloth's" },
  { at: 128.4, shows: [...ALL, "the number", "the near ear"] },
  { at: 131.3, shows: [...ALL, "the box", "the number"] },
  { at: 133, shows: ["the box", "the label", "the number"] },
  { at: 135.9, shows: [], instead: "the fire going out" },
  { at: 137, shows: ["the box", "the label", "the number"] },
  { at: 137.8, shows: ["voltkit", "pyranda", "the number"] },
  { at: 144.6, shows: ["the box", "the label", "the number"] },
  { at: 145.7, shows: ["voltkit", "pyranda", "the number"] },
  { at: 149.1, shows: ["mossloth"] },
  { at: 151, shows: [...ALL, "the number"] },
  { at: 151.9, shows: ["pyranda", "the box", "the number"] },
  { at: 154.6, shows: [...ALL, "the box", "the number"] },
  { at: 163.8, shows: ["the box", "the label", "the number"] },
  { at: 165, shows: [...ALL, "the box", "the number"] },
];

/** So much of a subject is seen, at least; and the one place where it is a hair
 *  less, looked at up close and left so. */
const SHOWN = 0.9;
const NEARLY_WHOLE = [
  // Pyranda's chin lies over the top edge of the 0; it reads as 10 all through.
  { subject: "the number", from: 50, to: 51.6, shown: 0.88 },
] as const;
export const leastShown = (subject: Subject, t: number) =>
  NEARLY_WHOLE.find(
    (it) => it.subject === subject && t >= it.from && t <= it.to,
  )?.shown ?? SHOWN;
