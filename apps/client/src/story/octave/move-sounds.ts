/**
 * What each Keeper's own move sounds like in the Octave, as data
 * (octave-sounds.ts plays it): recordings the story has already, none of
 * them a tone, so nothing but the notes is heard as a note. SOL's light and
 * TI's ribbon are only seen; your hits sound as every hit does.
 */
import {
  OCTAVE,
  octaveEase,
} from "../../../../../packages/shared/src/story/octave-game";
import type { OctaveNote } from "../../../../../packages/shared/src/story/octave";
import type { ComicCue } from "../comic/cues";

export interface MoveSound {
  cue: ComicCue;
  /** Under the notes and Fawnfare's hum. */
  volume: number;
  /** When, from the Keeper's lighting up (s), `misses` into the note. */
  at: (misses: number) => number;
}

const { see, meteor, lanterns, runes, gale } = OCTAVE;

export const MOVE_SOUNDS: Partial<
  Record<OctaveNote["name"], readonly MoveSound[]>
> = {
  // The meteor, far up, and down.
  DO: [
    { cue: "rumble", volume: 0.55, at: () => 0.9 },
    { cue: "burst", volume: 0.6, at: () => see + meteor.lands },
  ],
  // The bubble comes with Tidelotl.
  RE: [{ cue: "bubble", volume: 0.8, at: () => 0.9 }],
  // The one lantern that is really there touches down.
  MI: [
    {
      cue: "pop",
      volume: 0.8,
      at: (misses) => see + lanterns.falls * octaveEase(misses).time,
    },
  ],
  // The rune, on and off.
  FA: [
    { cue: "blip", volume: 0.7, at: () => 0.15 },
    { cue: "blip", volume: 0.45, at: () => runes.shown },
  ],
  LA: [{ cue: "breeze", volume: 0.9, at: () => see + gale.from - 0.2 }],
};
