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
  { at: 6.9, shows: ALL },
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
  { at: 37.1, shows: ["the tag"] },
  { at: 38, shows: ["voltkit", "the box", "the tag"] },
  { at: 41.7, shows: ["pyranda", "the number", "voltkit"] },
  { at: 45.2, shows: ["voltkit", "the box", "the label", "the number"] },
  { at: 46.6, shows: ["mossloth", "the box"] },
  { at: 48.7, shows: ["voltkit", "pyranda", "the label", "the number"] },
  { at: 52, shows: [], instead: "the window, and the way down from it" },
  { at: 55.6, shows: [...ALL, "the box", "the label"] },
  { at: 59.5, shows: ["mossloth", "voltkit", "the box", "the label"] },
  { at: 62.1, shows: [...ALL, "the box", "the label"] },
  { at: 63, shows: [], instead: "the dark, and eyes in it" },
  { at: 66.9, shows: ["voltkit"] },
  {
    at: 69.3,
    shows: ["mossloth", "the box", "the label", "the number", "the tag"],
  },
  { at: 76.7, shows: ["the label", "the tag", "the number"] },
  { at: 83.3, shows: ["voltkit", "the box", "the label"] },
  { at: 88.5, shows: ["pyranda", "voltkit", "the box"] },
  { at: 91.5, shows: ["voltkit", "the box", "the label"] },
  { at: 93.7, shows: [], instead: "a leaf, a drop and its ring" },
  { at: 96.3, shows: [], instead: "that ring, opening" },
  // (On a head it is between the ears: the near one covers its label.)
  { at: 97.2, shows: [...ALL, "the number", "the near ear"] },
  { at: 99.1, shows: ["mossloth"] },
  { at: 100.9, shows: [], instead: "Voltkit, gliding past in front" },
  { at: 101.3, shows: ["mossloth"] },
  { at: 101.7, shows: ["voltkit", "the number", "the near ear"] },
  { at: 104.3, shows: ["voltkit", "the number", "the near ear"] },
  // (Turning round, toward us: an ear at each side of it.)
  { at: 107.6, shows: ["voltkit", "the number"] },
  { at: 107.9, shows: ["voltkit", "the number", "the near ear"] },
  { at: 108.5, shows: ["voltkit"] },
  { at: 112.7, shows: ["mossloth"] },
  { at: 119.4, shows: ["voltkit", "pyranda", "the box", "the label"] },
  { at: 124.7, shows: ["voltkit", "the box", "the label"] },
  { at: 128.5, shows: [], instead: "one foot of Mossloth's" },
  { at: 130.9, shows: [...ALL, "the number", "the near ear"] },
  { at: 132.1, shows: [...ALL, "the box", "the number"] },
  { at: 132.9, shows: ["the box", "the label", "the number"] },
  { at: 135, shows: [], instead: "the fire going out" },
  { at: 136.1, shows: ["the box", "the label", "the number"] },
  { at: 136.9, shows: ["voltkit", "pyranda", "the number"] },
  { at: 143.7, shows: ["the box", "the label", "the number"] },
  { at: 144.8, shows: ["voltkit", "pyranda", "the number"] },
  { at: 148.2, shows: ["mossloth"] },
  { at: 150.1, shows: [...ALL, "the number"] },
  { at: 151, shows: ["pyranda", "the box", "the number"] },
  { at: 153.7, shows: [...ALL, "the box", "the number"] },
  { at: 162.9, shows: ["the box", "the label", "the number"] },
  { at: 163.7, shows: [...ALL, "the box", "the number"] },
];
