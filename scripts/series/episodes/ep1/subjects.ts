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
  { at: 4.9, shows: ALL },
  { at: 10.4, shows: ["pyranda"] },
  { at: 14.2, shows: ["voltkit"] },
  { at: 17.3, shows: ["voltkit", "pyranda"] },
  { at: 18.3, shows: ["voltkit", "pyranda"] },
  { at: 21, shows: [], instead: "the door, shaking" },
  // (Pyranda is under the table by now: only the ears are to be seen.)
  { at: 22.3, shows: ["voltkit", "mossloth"] },
  { at: 24.5, shows: [], instead: "the latch" },
  { at: 26.6, shows: [], instead: "the door, opening" },
  { at: 28.1, shows: ["the box", "the label", "the number"] },
  { at: 31.1, shows: ["the box", "the label"] },
  { at: 31.4, shows: ["voltkit", "the box", "the label"] },
  { at: 33.6, shows: ["pyranda", "voltkit", "the box", "the label"] },
  { at: 36.3, shows: ["the tag"] },
  { at: 37.2, shows: ["voltkit", "the box", "the tag"] },
  { at: 40.9, shows: ["pyranda", "the number", "voltkit"] },
  { at: 44.4, shows: ["voltkit", "the box", "the label", "the number"] },
  { at: 45.4, shows: ["mossloth", "the box"] },
  { at: 47.5, shows: ["voltkit", "pyranda", "the label", "the number"] },
  { at: 50.8, shows: [], instead: "the window, and the way down from it" },
  { at: 54.4, shows: [...ALL, "the box", "the label"] },
  { at: 58.3, shows: ["mossloth", "voltkit", "the box", "the label"] },
  { at: 60.9, shows: [...ALL, "the box", "the label"] },
  { at: 61.8, shows: [], instead: "the dark, and eyes in it" },
  { at: 65.7, shows: ["voltkit"] },
  {
    at: 68.1,
    shows: ["mossloth", "the box", "the label", "the number", "the tag"],
  },
  { at: 75.5, shows: ["the label", "the tag", "the number"] },
  { at: 82.1, shows: ["voltkit", "the box", "the label"] },
  { at: 87.3, shows: ["pyranda", "voltkit", "the box"] },
  { at: 91.5, shows: ["voltkit", "the box", "the label"] },
  { at: 93.9, shows: [], instead: "a leaf, a drop and its ring" },
  { at: 96.5, shows: [], instead: "that ring, opening" },
  // (On a head it is between the ears: the near one covers its label.)
  { at: 97.4, shows: [...ALL, "the number", "the near ear"] },
  { at: 99.3, shows: ["mossloth"] },
  { at: 101.1, shows: [], instead: "Voltkit, gliding past in front" },
  { at: 101.5, shows: ["mossloth"] },
  { at: 101.9, shows: ["voltkit", "the number", "the near ear"] },
  { at: 104.5, shows: ["voltkit", "the number", "the near ear"] },
  // (Turning round, toward us: an ear at each side of it.)
  { at: 107.8, shows: ["voltkit", "the number"] },
  { at: 108.1, shows: ["voltkit", "the number", "the near ear"] },
  { at: 108.7, shows: ["voltkit"] },
  { at: 112.9, shows: ["mossloth"] },
  { at: 119.6, shows: ["voltkit", "pyranda", "the box", "the label"] },
  { at: 124.9, shows: ["voltkit", "the box", "the label"] },
  { at: 128.7, shows: [], instead: "one foot of Mossloth's" },
  { at: 131.1, shows: [...ALL, "the number", "the near ear"] },
  { at: 132.3, shows: [...ALL, "the box", "the number"] },
  { at: 133.1, shows: ["the box", "the label", "the number"] },
  { at: 135.2, shows: [], instead: "the fire going out" },
  { at: 136.3, shows: ["the box", "the label", "the number"] },
  { at: 137.1, shows: ["voltkit", "pyranda", "the number"] },
  { at: 143.9, shows: ["the box", "the label", "the number"] },
  { at: 145, shows: ["voltkit", "pyranda", "the number"] },
  { at: 148.4, shows: ["mossloth"] },
  { at: 150.3, shows: [...ALL, "the number"] },
  { at: 151.2, shows: ["pyranda", "the box", "the number"] },
  { at: 153.9, shows: [...ALL, "the box", "the number"] },
  { at: 163.1, shows: ["the box", "the label", "the number"] },
  { at: 163.9, shows: [...ALL, "the box", "the number"] },
];
