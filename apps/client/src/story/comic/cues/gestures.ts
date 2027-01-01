/**
 * The small cartoon sounds of the champions' gestures (owner, 1 Jan: "ở những
 * cử chỉ hành động của tướng m cho âm thanh hoạt họa vui vui"): plucked and
 * struck, never a voice. One family a gesture, each with a few takes. Which
 * gesture plays which, and when, is acting/gesture-sounds.ts's.
 */
import { fromDb } from "../../../sfx-recipes";
import type { CueSpec } from "./cue";

/** What stands in for a recording that can't be had: soft plucks, each
 *  (after s, from Hz, to Hz), `db` louder than they are written. */
const plucks = (
  db: number,
  ...notes: readonly (readonly [at: number, from: number, to: number])[]
): CueSpec["recipe"] => ({
  gain: fromDb(db),
  layers: notes.map(([at, from, to]) => ({
    tone: "triangle",
    from,
    to,
    at,
    length: 0.22,
    attack: 0.004,
    level: 0.1,
  })),
});

export const GESTURE_CUES = {
  /** A grace note and a leap; the string it lands on quivers. */
  gestureStart: {
    recording: "story-gesture-start-1",
    takes: [
      "story-gesture-start-2",
      "story-gesture-start-3",
      "story-gesture-start-4",
    ],
    recipe: plucks(1.9, [0, 392, 392], [0.075, 523, 540]),
  },
  /** Three steps up a toy xylophone. */
  gestureCheer: {
    recording: "story-gesture-cheer-1",
    takes: ["story-gesture-cheer-2", "story-gesture-cheer-3"],
    recipe: plucks(2.8, [0, 523, 523], [0.085, 659, 659], [0.17, 784, 784]),
  },
  /** A string pulled up with the shoulders, and let down. */
  gestureShrug: {
    recording: "story-gesture-shrug-1",
    takes: [
      "story-gesture-shrug-2",
      "story-gesture-shrug-3",
      "story-gesture-shrug-4",
    ],
    recipe: plucks(2.5, [0, 262, 349], [0.22, 349, 233]),
  },
  /** A string that runs up to where the paw stops. */
  gesturePoint: {
    recording: "story-gesture-point-1",
    takes: ["story-gesture-point-2", "story-gesture-point-3"],
    recipe: plucks(5.9, [0, 262, 392]),
  },
  /** Two soft notes of a kalimba. */
  gestureOffer: {
    recording: "story-gesture-offer-1",
    takes: ["story-gesture-offer-2", "story-gesture-offer-3"],
    recipe: plucks(1.9, [0, 262, 262], [0.15, 392, 392]),
  },
  /** A plucked chord rolled upward. */
  gestureProud: {
    recording: "story-gesture-proud-1",
    takes: ["story-gesture-proud-2", "story-gesture-proud-3"],
    recipe: plucks(0.8, [0, 196, 196], [0.04, 330, 330], [0.08, 523, 523]),
  },
  /** One bounce of a belly. */
  gestureLaugh: {
    recording: "story-gesture-laugh-1",
    takes: ["story-gesture-laugh-2"],
    recipe: plucks(1.9, [0, 392, 380]),
  },
  /** One sway of a raised paw. */
  gestureWave: {
    recording: "story-gesture-wave-1",
    recipe: plucks(1.9, [0, 392, 392]),
  },
} satisfies Record<string, CueSpec>;
