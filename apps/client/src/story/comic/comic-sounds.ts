/**
 * The comic's sounds: the game's own sound effects as data (sfx.ts
 * recipes, rendered with Web Audio in the moment), played through the
 * effects bus (audio.ts: the Effects slider, its limiter, mute). No files,
 * so nothing downloads mid-comic; all are made here, in this file, by this
 * game (no outside source or licence).
 *
 * Each panel's cues come from the chapter's sound notes
 * (docs/story/03-chapter-1.md: "a low, slightly flat hum; a breeze", "a
 * long, comfortable snore", "a ground burst, then dirt pattering down").
 * The screen adds two of its own, quiet: a page-turn swish when a panel
 * comes in and a soft pop when a bubble does. Every sound rises and falls
 * on its own envelope, so none is cut short; none loops; there is no
 * ambience bed under the comic (CLAUDE.md, "Courts have no background
 * ambience"). Its only music is a song of the owner's from a moment on
 * (comic-music.ts: chapter 1's, from the KRUMP).
 */
import type { SfxRecipe } from "../../sfx";
import type { SoundCall } from "../../battle-sounds";
import { fromDb } from "../../sfx-recipes";
import type { ComicMusicAudio } from "./comic-music";
import type { SoundId } from "../../sounds/sound-files";

/**
 * What a comic plays through: the game's AudioManager (audio.ts), its
 * song (comic-music.ts) included.
 */
export interface ComicAudio extends ComicMusicAudio {
  /** Let a tap start the audio context (a page tap is not a button). */
  unlock(): void;
  /** A cue: `sound`'s recording when it is decoded, else its recipe. */
  sfx(call: SoundCall | null, sound?: SoundId): void;
  /** Fade the song out while the comic is open, back in when it closes. */
  holdMusic(held: boolean): void;
}

export type ComicCue =
  "hum" | "sour" | "breeze" | "snore" | "burst" | "patter" | "pop" | "turn";

/**
 * The recording each cue plays (sounds/sound-files.ts; owner, 21 Dec: the
 * story's sounds more real). Its recipe below plays only where the file
 * can't be had.
 */
export const COMIC_RECORDINGS: Record<ComicCue, SoundId> = {
  hum: "story-hum",
  sour: "story-sour",
  breeze: "story-breeze",
  snore: "story-snore",
  burst: "story-burst",
  patter: "story-patter",
  pop: "story-pop",
  turn: "story-turn",
};

export const COMIC_SOUNDS: Record<ComicCue, SfxRecipe> = {
  // The Vale's hum: two low tones a few hertz apart, so it beats (flat,
  // slightly wrong), swelling in and out. Quiet: low sines carry far more
  // energy than they sound, and at +8 dB it out-weighed the KRUMP by 11 dB
  // (recorded RMS, 18 Dec); the test holds it under the burst.
  hum: {
    gain: fromDb(-6),
    layers: [
      {
        tone: "sine",
        from: 112,
        to: 108,
        length: 1.5,
        attack: 0.45,
        hold: 0.3,
        level: 0.3,
      },
      {
        tone: "sine",
        from: 115.5,
        to: 111,
        length: 1.5,
        attack: 0.45,
        hold: 0.3,
        level: 0.22,
        wobble: { rate: 3, depth: 0.012 },
      },
      {
        tone: "triangle",
        from: 224,
        to: 216,
        length: 1.4,
        attack: 0.5,
        level: 0.06,
      },
    ],
  },
  // The sour note over the hum: two tones a little flatter, bending down,
  // at the hum's loudest level.
  sour: {
    gain: fromDb(5),
    layers: [
      {
        tone: "sine",
        from: 112,
        to: 101,
        length: 0.9,
        attack: 0.05,
        level: 0.3,
      },
      {
        tone: "sine",
        from: 116.5,
        to: 104,
        length: 0.9,
        attack: 0.05,
        level: 0.22,
        wobble: { rate: 5, depth: 0.02 },
      },
    ],
  },
  // A breeze across the road: a soft rush of air, once.
  breeze: {
    gain: fromDb(2),
    layers: [
      {
        noise: true,
        length: 1.5,
        attack: 0.55,
        hold: 0.2,
        level: 0.16,
        filter: { type: "bandpass", from: 700, to: 1400, q: 0.8 },
        flutter: { rate: 2.5, depth: 0.35 },
      },
    ],
  },
  // A long, comfortable snore: a low rumble drawn in, then let out.
  snore: {
    gain: fromDb(7),
    layers: [
      {
        noise: true,
        length: 0.9,
        attack: 0.5,
        level: 0.22,
        filter: { type: "lowpass", from: 380, to: 520, q: 1.6 },
        flutter: { rate: 24, depth: 0.6 },
      },
      {
        tone: "sawtooth",
        from: 74,
        to: 82,
        length: 0.9,
        attack: 0.5,
        level: 0.05,
        filter: { type: "lowpass", from: 300, to: 300, q: 0.7 },
      },
      {
        noise: true,
        at: 0.85,
        length: 0.7,
        attack: 0.08,
        level: 0.12,
        filter: { type: "bandpass", from: 900, to: 500, q: 0.9 },
      },
    ],
  },
  // The ground bursts open: a deep thump with a crunch of earth.
  burst: {
    gain: fromDb(6),
    layers: [
      { tone: "sine", from: 140, to: 38, length: 0.45, level: 0.5 },
      {
        noise: true,
        length: 0.5,
        attack: 0.005,
        level: 0.4,
        filter: { type: "lowpass", from: 2400, to: 260, q: 0.8 },
      },
      {
        noise: true,
        at: 0.02,
        length: 0.22,
        level: 0.18,
        filter: { type: "bandpass", from: 1500, to: 700, q: 1.2 },
      },
    ],
  },
  // Dirt pattering down after it: a few small falls.
  patter: {
    gain: fromDb(5),
    layers: [0, 0.13, 0.31, 0.46, 0.68, 0.9].map((at, i) => ({
      noise: true as const,
      at,
      length: 0.07,
      attack: 0.003,
      level: 0.16 - i * 0.015,
      filter: { type: "bandpass" as const, from: 2600, to: 1400, q: 1.3 },
    })),
  },
  // A bubble comes in: a soft, short pop, never sharp.
  pop: {
    gain: fromDb(6),
    layers: [
      {
        tone: "sine",
        from: 520,
        to: 820,
        length: 0.07,
        attack: 0.01,
        level: 0.12,
      },
    ],
  },
  // A panel comes in: a quiet paper swish.
  turn: {
    gain: fromDb(4),
    layers: [
      {
        noise: true,
        length: 0.22,
        attack: 0.07,
        level: 0.1,
        filter: { type: "bandpass", from: 1800, to: 3600, q: 0.9 },
      },
    ],
  },
};

/** How often one cue may play again (s): a burst of bubbles is not a burst of pops. */
const GAP: Partial<Record<ComicCue, number>> = { pop: 0.25, turn: 0.2 };
/** The screen's own cues sit under the panel's. */
const VOLUME: Partial<Record<ComicCue, number>> = { pop: 0.7, turn: 0.6 };

/** A cue as the effects bus plays it, `volume` of its usual level. */
export function comicCall(cue: ComicCue, volume = 1): SoundCall {
  return {
    recipe: COMIC_SOUNDS[cue],
    key: `comic:${cue}`,
    gap: GAP[cue] ?? 0.1,
    volume: (VOLUME[cue] ?? 1) * volume,
    pan: 0,
    priority: 2,
    vary: cue === "pop",
  };
}
