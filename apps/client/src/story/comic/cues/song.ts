/**
 * The song everybody in the Vale hums, DO RE MI SOL, one cue a note, each
 * sung at its own pitch: none needs `semitones`, and none needs cutting
 * (story/premiere/film.ts). The player's have two takes, so a second time
 * round is never a copy.
 */
import type { SoundId } from "../../../sounds/sound-files";
import { fromDb } from "../../../sfx-recipes";
import type { CueSpec } from "./cue";

const SECONDS = { short: 0.38, long: 0.74 };

const hums = (
  recording: SoundId,
  hz: number,
  length: number,
  { takes, db = -17.3 }: { takes?: readonly SoundId[]; db?: number } = {},
): CueSpec => ({
  recording,
  ...(takes && { takes }),
  recipe: {
    gain: fromDb(db),
    layers: [
      { tone: "sine", from: hz, to: hz, length, attack: 0.06, level: 0.1 },
    ],
  },
});

export const SONG_CUES = {
  // You, walking along and pleased with the day: three short, the last held.
  songDo: hums("story-song-do", 523, SECONDS.short, {
    takes: ["story-song-do-2"],
  }),
  songRe: hums("story-song-re", 587, SECONDS.short, {
    takes: ["story-song-re-2"],
  }),
  songMi: hums("story-song-mi", 659, SECONDS.short, {
    takes: ["story-song-mi-2"],
  }),
  songSol: hums("story-song-sol", 784, SECONDS.long, {
    takes: ["story-song-sol-2"],
  }),
  // Two villagers, never quite together.
  songDoByTwo: hums("story-song-do-by-two", 523, 0.56),
  songReByTwo: hums("story-song-re-by-two", 587, 0.56),
  songMiByTwo: hums("story-song-mi-by-two", 659, 0.56),
  songSolByTwo: hums("story-song-sol-by-two", 784, 0.95),
  // "mmMEHHhh~": a sheep on SOL. It holds it in, then its mouth falls open.
  sheepSings: hums("story-song-sheep", 392, 1.28, { db: -11.5 }),
  // "hMm... mm?", from far off, between SOL and LA: nobody's note. (Its
  // recipe is an octave up, where a phone's speaker plays it, and as long as
  // a recipe may be; the recording takes 1.95 s.)
  wrongHum: hums("story-song-wrong", 415, 1.6, { db: -11 }),
} satisfies Record<string, CueSpec>;
