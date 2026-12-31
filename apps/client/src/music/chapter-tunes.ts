/**
 * The story's own music (owner, 31 Dec: "chọn B nha"; docs/story-audio/
 * direction.md): one tune, and for each chapter two recordings of it, the
 * same length and in step: calm, which has the melody, and trouble. The map
 * and the comics play it (tune-player.ts), never a fight. Made by
 * scripts/story-audio/score_chapter_1.py and scripts/music/loop-tunes.py,
 * which prints the gains. A chapter with no tune here sounds as its places
 * do (story/comic/soundscapes/).
 */
import oneCalmUrl from "./tune-one-calm.m4a";
import oneTroubleUrl from "./tune-one-trouble.m4a";

/** What can sound. */
export const TUNE_PARTS = ["calm", "trouble"] as const;
export type TunePart = (typeof TUNE_PARTS)[number];
/** How the music is at a moment: one of its parts, or silent on purpose. */
export type Mood = TunePart | "silent";

interface ChapterTune {
  /** Whole bars from its first note to its first note again. */
  bars: number;
  /** Each part's file, and its level in the mix. */
  parts: Readonly<Record<TunePart, { url: string; gain: number }>>;
}

export const CHAPTER_TUNES = {
  one: {
    bars: 32,
    parts: {
      calm: { url: oneCalmUrl, gain: 0.357 },
      trouble: { url: oneTroubleUrl, gain: 0.254 },
    },
  },
} as const satisfies Record<string, ChapterTune>;
export type TuneId = keyof typeof CHAPTER_TUNES;

/** By a comic's chapter ("ch1", its id's first part) and the catalog's. */
const TUNE_OF: Readonly<Record<string, TuneId>> = { ch1: "one", c1: "one" };
/** A chapter's tune, if it has one yet. */
export const tuneOf = (chapter: string): TuneId | undefined => TUNE_OF[chapter];
