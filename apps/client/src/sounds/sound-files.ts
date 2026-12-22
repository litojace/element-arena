import { STAR_SOUNDS } from "./files/stars";
import { STORY_CHAPTER_1_SOUNDS } from "./files/story-chapter-1";
import { STORY_COMIC_SOUNDS } from "./files/story-comic";
import { STORY_NOTE_SOUNDS } from "./files/story-notes";
import { STORY_SHALLOWS_SOUNDS } from "./files/story-shallows";
import { STORY_GARDENS_SOUNDS } from "./files/story-gardens";
import { STORY_HEIGHTS_SOUNDS } from "./files/story-heights";
import { STORY_PEAKS_SOUNDS } from "./files/story-peaks";
import { STORY_COILWORKS_SOUNDS } from "./files/story-coilworks";
import { STORY_PLAZA_SOUNDS } from "./files/story-plaza";
import { STORY_PROMENADE_SOUNDS } from "./files/story-promenade";
import type { SoundFile } from "./files/sound-file";
import { decode, readSong } from "../music-files";
import type { CueId } from "../sfx-recipes";

/**
 * Recorded sounds (owner, 21 Dec: the story's sounds more real, the story
 * first): short CC0 recordings, cut and levelled (sounds/CREDITS.md has
 * each one's source, author and licence, and how it was cut). They play
 * through the effects bus like the synthesized effects (audio.ts `sfx`),
 * so the Effects slider and mute apply. All are fetched and decoded at
 * launch, a few kilobytes each, so none loads when it is due; a sound
 * whose file can't be had plays its synthesized recipe instead. New ones
 * are a set of their own in files/ and one line here.
 */
const ALL = {
  ...STORY_COMIC_SOUNDS,
  ...STORY_CHAPTER_1_SOUNDS,
  ...STAR_SOUNDS,
  ...STORY_NOTE_SOUNDS,
  ...STORY_SHALLOWS_SOUNDS,
  ...STORY_GARDENS_SOUNDS,
  ...STORY_HEIGHTS_SOUNDS,
  ...STORY_PLAZA_SOUNDS,
  ...STORY_PEAKS_SOUNDS,
  ...STORY_PROMENADE_SOUNDS,
  ...STORY_COILWORKS_SOUNDS,
} satisfies Record<string, SoundFile>;

/** The files, apart, so a test can see no two use one name. */
export const SOUND_SETS = [
  STORY_COMIC_SOUNDS,
  STORY_CHAPTER_1_SOUNDS,
  STAR_SOUNDS,
  STORY_NOTE_SOUNDS,
  STORY_SHALLOWS_SOUNDS,
  STORY_HEIGHTS_SOUNDS,
  STORY_PLAZA_SOUNDS,
  STORY_PEAKS_SOUNDS,
  STORY_PROMENADE_SOUNDS,
  STORY_COILWORKS_SOUNDS,
  STORY_GARDENS_SOUNDS,
] as const;

export type SoundId = keyof typeof ALL;
export const SOUND_FILES: Readonly<Record<SoundId, SoundFile>> = ALL;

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
