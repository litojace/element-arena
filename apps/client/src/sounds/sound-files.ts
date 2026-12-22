import burstUrl from "./story-burst.m4a";
import breezeUrl from "./story-breeze.m4a";
import humUrl from "./story-hum.m4a";
import patterUrl from "./story-patter.m4a";
import popUrl from "./story-pop.m4a";
import snoreUrl from "./story-snore.m4a";
import sourUrl from "./story-sour.m4a";
import turnUrl from "./story-turn.m4a";
import noteDoUrl from "./story-note-do.m4a";
import noteReUrl from "./story-note-re.m4a";
import noteMiUrl from "./story-note-mi.m4a";
import noteFaUrl from "./story-note-fa.m4a";
import noteSolUrl from "./story-note-sol.m4a";
import noteLaUrl from "./story-note-la.m4a";
import noteTiUrl from "./story-note-ti.m4a";
import noteHighDoUrl from "./story-note-high-do.m4a";
import star1Url from "./star-1.m4a";
import star2Url from "./star-2.m4a";
import star3Url from "./star-3.m4a";
import starFlyUrl from "./star-fly.m4a";
import starsAllUrl from "./stars-all.m4a";
import { decode, readSong } from "../music-files";
import type { KeeperNoteId } from "../../../../packages/shared/src/keeper-notes";
import type { CueId } from "../sfx-recipes";

/**
 * Recorded sounds (owner, 21 Dec: the story's sounds more real, the story
 * first): short CC0 recordings, cut and levelled (sounds/CREDITS.md has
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
  // The Keepers' notes at the Plaza's fountain (plaza/notes/).
  | `story-note-${KeeperNoteId}`
  | "star-1"
  | "star-2"
  | "star-3"
  | "star-fly"
  | "stars-all";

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
  "story-note-do": { url: noteDoUrl, gain: 0.279 },
  "story-note-re": { url: noteReUrl, gain: 0.272 },
  "story-note-mi": { url: noteMiUrl, gain: 0.279 },
  "story-note-fa": { url: noteFaUrl, gain: 0.275 },
  "story-note-sol": { url: noteSolUrl, gain: 0.285 },
  "story-note-la": { url: noteLaUrl, gain: 0.282 },
  "story-note-ti": { url: noteTiUrl, gain: 0.339 },
  "story-note-high-do": { url: noteHighDoUrl, gain: 0.288 },
  "star-1": { url: star1Url, gain: 0.653 },
  "star-2": { url: star2Url, gain: 0.728 },
  "star-3": { url: star3Url, gain: 0.94 },
  "star-fly": { url: starFlyUrl, gain: 0.071 },
  "stars-all": { url: starsAllUrl, gain: 1.246 },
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
