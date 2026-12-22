import burstUrl from "./story-burst.m4a";
import breezeUrl from "./story-breeze.m4a";
import finishBoulderUrl from "./story-finish-boulder.m4a";
import finishBubbleUrl from "./story-finish-bubble.m4a";
import finishPopUrl from "./story-finish-pop.m4a";
import finishSplatUrl from "./story-finish-splat.m4a";
import finishMewUrl from "./story-finish-mew.m4a";
import finishCurtainUrl from "./story-finish-curtain.m4a";
import finishRosesUrl from "./story-finish-roses.m4a";
import finishBlowUrl from "./story-finish-blow.m4a";
import finishSnoreUrl from "./story-finish-snore.m4a";
import finishZapUrl from "./story-finish-zap.m4a";
import humUrl from "./story-hum.m4a";
import patterUrl from "./story-patter.m4a";
import popUrl from "./story-pop.m4a";
import snoreUrl from "./story-snore.m4a";
import sourUrl from "./story-sour.m4a";
import turnUrl from "./story-turn.m4a";
import star1Url from "./star-1.m4a";
import star2Url from "./star-2.m4a";
import star3Url from "./star-3.m4a";
import starFlyUrl from "./star-fly.m4a";
import starsAllUrl from "./stars-all.m4a";
import { decode, readSong } from "../music-files";
import type { CueId } from "../sfx-recipes";

/**
 * Recorded sounds (owner, 21 Dec: the story's sounds more real, the story
 * first; the knockout finishes' since): short CC0 recordings, cut and levelled (sounds/CREDITS.md has
 * each one's source, author and licence, and how it was cut). They play
 * through the effects bus like the synthesized effects (audio.ts `sfx`),
 * so the Effects slider and mute apply. All are fetched and decoded at
 * launch, a few kilobytes each, so none loads when it is due; a sound
 * whose file can't be had plays its synthesized recipe instead.
 */
export type SoundId =
  | "story-hum"
  | "story-sour"
  | "story-breeze"
  | "story-snore"
  | "story-burst"
  | "story-patter"
  | "story-turn"
  | "story-pop"
  | "star-1"
  | "star-2"
  | "star-3"
  | "star-fly"
  | "stars-all"
  | FinishSoundId;
/** The knockout finishes' (knockout-sounds.ts). */
export type FinishSoundId =
  | "story-finish-boulder"
  | "story-finish-bubble"
  | "story-finish-pop"
  | "story-finish-splat"
  | "story-finish-mew"
  | "story-finish-curtain"
  | "story-finish-roses"
  | "story-finish-blow"
  | "story-finish-snore"
  | "story-finish-zap";

export interface SoundFile {
  url: string;
  /**
   * Its level on the effects bus, against the recipe it stands in for:
   * the files peak at -1 dBFS, and this brings each one's loudest 50 ms to
   * its recipe's (measured as docs/music.md does; PR #1505).
   */
  gain: number;
}

export const SOUND_FILES: Record<SoundId, SoundFile> = {
  "story-hum": { url: humUrl, gain: 0.1 },
  "story-sour": { url: sourUrl, gain: 0.1 },
  "story-breeze": { url: breezeUrl, gain: 0.059 },
  "story-snore": { url: snoreUrl, gain: 0.126 },
  "story-burst": { url: burstUrl, gain: 0.282 },
  "story-patter": { url: patterUrl, gain: 0.082 },
  "story-turn": { url: turnUrl, gain: 0.299 },
  "story-pop": { url: popUrl, gain: 0.401 },
  "star-1": { url: star1Url, gain: 0.653 },
  "star-2": { url: star2Url, gain: 0.728 },
  "star-3": { url: star3Url, gain: 0.94 },
  "star-fly": { url: starFlyUrl, gain: 0.071 },
  "stars-all": { url: starsAllUrl, gain: 1.246 },
  "story-finish-boulder": { url: finishBoulderUrl, gain: 0.692 },
  "story-finish-bubble": { url: finishBubbleUrl, gain: 0.248 },
  "story-finish-pop": { url: finishPopUrl, gain: 0.295 },
  "story-finish-splat": { url: finishSplatUrl, gain: 0.977 },
  "story-finish-mew": { url: finishMewUrl, gain: 0.153 },
  "story-finish-curtain": { url: finishCurtainUrl, gain: 0.351 },
  "story-finish-roses": { url: finishRosesUrl, gain: 0.282 },
  "story-finish-blow": { url: finishBlowUrl, gain: 0.263 },
  "story-finish-snore": { url: finishSnoreUrl, gain: 0.269 },
  "story-finish-zap": { url: finishZapUrl, gain: 0.733 },
};

/** The game's cues that play a recording (story/star-reveal.ts's). */
export const CUE_SOUNDS: Partial<Record<CueId, SoundId>> = {
  "star-1": "star-1",
  "star-2": "star-2",
  "star-3": "star-3",
  "star-fly": "star-fly",
  "stars-all": "stars-all",
};

/** Downloads a sound's bytes; null turns the recordings off (a test). */
export type SoundFetcher = ((url: string) => Promise<ArrayBuffer>) | null;
const fetchBytes: SoundFetcher = async (url) => readSong(await fetch(url));

/**
 * The recordings, fetched and decoded once, all at launch (audio.ts
 * `start`). A buffer plays in any audio context, so a context made again
 * after the app comes back from the background keeps them. One whose
 * download or decode failed is not asked for again: its recipe plays.
 */
export class SoundLibrary {
  private buffers = new Map<SoundId, AudioBuffer>();
  private loading?: Promise<void>;
  constructor(private fetcher: SoundFetcher = fetchBytes) {}
  /** The decoded recording, if it is ready. */
  ready(id: SoundId) {
    return this.buffers.get(id);
  }
  /** The sounds decoded so far (for the tests). */
  decoded() {
    return [...this.buffers.keys()];
  }
  /** Fetch and decode every sound, one after another; once. */
  load(context: BaseAudioContext) {
    if (!this.fetcher) return Promise.resolve();
    this.loading ??= (async () => {
      for (const id of Object.keys(SOUND_FILES) as SoundId[]) {
        // Left out of this build (build-tools/story-cut.ts).
        if (!SOUND_FILES[id].url) continue;
        try {
          const bytes = await this.fetcher!(SOUND_FILES[id].url);
          this.buffers.set(id, await decode(context, bytes));
        } catch (error) {
          // Said in the console (Safari's Web Inspector on an iPhone).
          console.warn(`Sound: ${id} not loaded, its recipe plays`, error);
        }
      }
    })();
    return this.loading;
  }
}
