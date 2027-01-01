/**
 * The two sounds every chapter plays at a pitch of its own (a panel's cue
 * gives its `semitones`, and `cutAfter` where somebody stops):
 *
 * - `mm`: a Sproutling's small hum, in a panel's corner from chapter 1 to the
 *   finale (docs/story/02-chapters.md on claude/story-design). Faint: it is
 *   for a player who listens. Fawnfare hums the same note in a voice of its
 *   own (fawnfare.ts).
 * - `keeperNote`: the clean note, in nobody's voice: the Plaza's fountain,
 *   the premiere, and the newcomer's SOL. It is recorded at DO; KEEPER_NOTES
 *   has each note's semitones. What a Keeper gives back is its own
 *   (keepers.ts).
 */
import { fromDb } from "../../../sfx-recipes";
import type { CueSpec } from "./cue";

/** The scale the Keepers give back, one note a chapter, in semitones above DO. */
export const KEEPER_NOTES = {
  do: 0,
  re: 2,
  mi: 4,
  fa: 5,
  sol: 7,
  la: 9,
  ti: 11,
} as const;

/**
 * The hum's `volume` on every chapter's "In the dark" page, where it is all
 * that happens: the owner's choice by ear out of 1, 2.5 and 5 (22 Dec, #320).
 * Everywhere else it stays at its own faint level.
 */
export const HUM_IN_THE_DARK = 2.5;

/**
 * Fawnfare's, over its hiding level, once it is found: what slips out of it,
 * 6 dB up, and the HMMM! at its name, 12 dB up (the owner's "Nai con giọng 1"
 * and the lead's levels, 1 Jan). Its letters are big: they have to be heard.
 */
export const OUT_IN_THE_OPEN = 2;
export const HMMM = 4;

const DO_HZ = 523.25;
/** What a pure note loses in a phone's range for each octave up (dB). */
const LOST_AN_OCTAVE = 2;
/** A Keeper's note at `hz`, for a device that can't play its recording. */
export const keeperNoteRecipe = (hz: number): CueSpec["recipe"] => ({
  gain: fromDb(-6 + LOST_AN_OCTAVE * Math.log2(hz / DO_HZ)),
  layers: [
    { tone: "sine", from: hz, to: hz, length: 1.6, level: 0.26 },
    { tone: "sine", from: 2 * hz, to: 2 * hz, length: 1.1, level: 0.08 },
    {
      tone: "triangle",
      from: hz / 2,
      to: hz / 2,
      length: 1.6,
      attack: 0.25,
      hold: 0.4,
      level: 0.1,
    },
  ],
});

export const NOTE_CUES = {
  mm: {
    recording: "story-sprout-1",
    takes: ["story-sprout-2", "story-sprout-3"],
    clear: 1200,
    recipe: {
      gain: fromDb(-21),
      layers: [
        {
          tone: "triangle",
          from: 470,
          to: 482,
          length: 0.8,
          attack: 0.08,
          hold: 0.5,
          level: 0.2,
          wobble: { rate: 5, depth: 0.02 },
        },
      ],
    },
  },
  keeperNote: {
    recording: "story-keeper-note",
    clear: 2500,
    recipe: keeperNoteRecipe(DO_HZ),
  },
} satisfies Record<string, CueSpec>;
