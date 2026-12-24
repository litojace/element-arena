import { KNOCKOUT_SOUNDS } from "./files/knockout";
import { STAR_SOUNDS } from "./files/stars";
import { STORY_CHAPTER_1_SOUNDS } from "./files/story-chapter-1";
import { STORY_COMIC_SOUNDS } from "./files/story-comic";
import { STORY_FINALE_SOUNDS } from "./files/story-finale";
import { STORY_PLAZA_SOUNDS } from "./files/story-plaza";
import { STORY_SHALLOWS_SOUNDS } from "./files/story-shallows";
import { STORY_GARDENS_SOUNDS } from "./files/story-gardens";
import { STORY_HEIGHTS_SOUNDS } from "./files/story-heights";
import { STORY_NOTE_SOUNDS } from "./files/story-notes";
import { STORY_PEAKS_SOUNDS } from "./files/story-peaks";
import { STORY_COILWORKS_SOUNDS } from "./files/story-coilworks";
import { STORY_PROMENADE_SOUNDS } from "./files/story-promenade";
import type { SoundFile } from "./files/sound-file";
import { DECODES, type DecodeLine } from "../music/decode-line";
import { decode, readSong } from "../music-files";
import type { CueId } from "../sfx-recipes";

/**
 * Recorded sounds (owner, 21 Dec: the story's sounds more real, the story
 * first; the knockout finishes' since): short CC0 recordings, cut and levelled (sounds/CREDITS.md has
 * each one's source, author and licence, and how it was cut). They play
 * through the effects bus like the synthesized effects (audio.ts `sfx`),
 * so the Effects slider and mute apply. None loads at launch: the screen
 * that plays some asks for them before it shows (audio.ts prepareSounds: a
 * comic its own, a story stage its stars', a match the finishes worn in it),
 * so none loads when it is due; a sound whose file can't be had plays its synthesized recipe instead. New
 * ones are a set of their own in files/ and one line here.
 */
const ALL = {
  ...STORY_COMIC_SOUNDS,
  ...STAR_SOUNDS,
  ...STORY_CHAPTER_1_SOUNDS,
  ...STORY_SHALLOWS_SOUNDS,
  ...STORY_PLAZA_SOUNDS,
  ...STORY_NOTE_SOUNDS,
  ...STORY_GARDENS_SOUNDS,
  ...STORY_HEIGHTS_SOUNDS,
  ...STORY_PROMENADE_SOUNDS,
  ...STORY_PEAKS_SOUNDS,
  ...STORY_COILWORKS_SOUNDS,
  ...STORY_FINALE_SOUNDS,
  ...KNOCKOUT_SOUNDS,
} satisfies Record<string, SoundFile>;

/** The files, apart, so a test can see no two use one name. */
export const SOUND_SETS = [
  STORY_COMIC_SOUNDS,
  STAR_SOUNDS,
  STORY_GARDENS_SOUNDS,
  STORY_HEIGHTS_SOUNDS,
  STORY_PLAZA_SOUNDS,
  STORY_PROMENADE_SOUNDS,
  STORY_CHAPTER_1_SOUNDS,
  STORY_PEAKS_SOUNDS,
  STORY_COILWORKS_SOUNDS,
  STORY_SHALLOWS_SOUNDS,
  STORY_NOTE_SOUNDS,
  STORY_FINALE_SOUNDS,
  KNOCKOUT_SOUNDS,
] as const;

export type SoundId = keyof typeof ALL;
/** The knockout finishes' (knockout-sounds.ts). */
export type FinishSoundId = keyof typeof KNOCKOUT_SOUNDS;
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
 * The recordings, fetched and decoded as a screen asks for them
 * (audio.ts prepareSounds), each once. A buffer plays in any audio
 * context, so a context made again after the app comes back from the
 * background keeps them. One whose download or decode failed plays its
 * recipe, and is tried again the next time a screen asks for it.
 */
export class SoundLibrary {
  private buffers = new Map<SoundId, AudioBuffer>();
  private loading = new Map<SoundId, Promise<void>>();
  private failed = new Set<SoundId>();
  constructor(
    private fetcher: SoundFetcher = fetchBytes,
    private line: DecodeLine = DECODES,
  ) {}
  /** The decoded recording, if it is ready. */
  ready(id: SoundId) {
    return this.buffers.get(id);
  }
  /** The sounds decoded so far (for the tests). */
  decoded() {
    return [...this.buffers.keys()];
  }
  /** Nothing more to wait for: each is decoded, or isn't coming this time. */
  settled(ids: readonly SoundId[]) {
    return ids.every(
      (id) =>
        !this.fetcher ||
        !SOUND_FILES[id].url ||
        this.buffers.has(id) ||
        this.failed.has(id),
    );
  }
  /** Fetch and decode `ids`; resolves once each is settled. */
  async load(context: BaseAudioContext, ids: readonly SoundId[]) {
    await Promise.all(ids.map((id) => this.loadOne(context, id)));
  }
  private loadOne(context: BaseAudioContext, id: SoundId): Promise<void> {
    const { fetcher } = this;
    const { url } = SOUND_FILES[id];
    // (No address: left out of this build, build-tools/story-cut.ts.)
    if (!fetcher || !url || this.buffers.has(id)) return Promise.resolve();
    const underWay = this.loading.get(id);
    if (underWay) return underWay;
    const load = fetcher(url)
      .then((bytes) => this.line.run(() => decode(context, bytes)))
      .then((buffer) => {
        this.failed.delete(id);
        this.buffers.set(id, buffer);
      })
      .catch((error: unknown) => {
        this.failed.add(id);
        // Said in the console (Safari's Web Inspector on an iPhone).
        console.warn(`Sound: ${id} not loaded, its recipe plays`, error);
      })
      .finally(() => this.loading.delete(id));
    this.loading.set(id, load);
    return load;
  }
}
