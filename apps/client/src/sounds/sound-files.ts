import { STAR_SOUNDS } from "./files/stars";
import { STORY_BED_SOUNDS } from "./files/story-beds";
import { STORY_CHAPTER_1_SOUNDS } from "./files/story-chapter-1";
import { STORY_QUAKE_SOUNDS } from "./files/story-quakes";
import { STORY_STONE_SOUNDS } from "./files/story-stone";
import { STORY_COILWORKS_SOUNDS } from "./files/story-coilworks";
import { STORY_COMIC_SOUNDS } from "./files/story-comic";
import { STORY_FAWNFARE_SOUNDS } from "./files/story-fawnfare";
import { STORY_GESTURE_SOUNDS } from "./files/story-gestures";
import { STORY_KEEPER_SOUNDS } from "./files/story-keepers";
import { STORY_SONG_SOUNDS } from "./files/story-song";
import { STORY_FINALE_SOUNDS } from "./files/story-finale";
import { STORY_SHALLOWS_SOUNDS } from "./files/story-shallows";
import { STORY_GARDENS_SOUNDS } from "./files/story-gardens";
import { STORY_HEIGHTS_SOUNDS } from "./files/story-heights";
import { STORY_MOMENT_SOUNDS } from "./files/story-moments";
import { STORY_NOTE_SOUNDS } from "./files/story-notes";
import { STORY_FOLEY_SOUNDS } from "./files/story-foley";
import { STORY_PLAZA_SOUNDS } from "./files/story-plaza";
import type { BedFile, SoundFile } from "./files/sound-file";
import { STORY_PEAKS_SOUNDS } from "./files/story-peaks";
import { STORY_PREMIERE_SOUNDS } from "./files/story-premiere";
import { STORY_PROMENADE_SOUNDS } from "./files/story-promenade";
import { DECODES, type DecodeLine } from "../music/decode-line";
import { decode, readSong } from "../music-files";
import type { CueId } from "../sfx-recipes";

/**
 * Recorded sounds (owner, 21 Dec: the story's sounds more real, the story
 * first): short CC0 recordings, cut and levelled (sounds/CREDITS.md has
 * each one's source, author and licence, and how it was cut). They play
 * through the effects bus like the synthesized effects (audio.ts `sfx`),
 * so the Effects slider and mute apply. None loads at launch: the screen
 * that plays some asks for them before it shows (audio.ts prepareSounds: a
 * comic its own, a story stage its stars', the Plaza its notes), so none
 * loads when it is due; a sound whose file can't be had plays its
 * synthesized recipe instead. New ones are a set of their own in files/ and
 * one line here.
 */
const ALL = {
  ...STORY_COMIC_SOUNDS,
  ...STORY_CHAPTER_1_SOUNDS,
  ...STORY_QUAKE_SOUNDS,
  ...STORY_STONE_SOUNDS,
  ...STAR_SOUNDS,
  ...STORY_SHALLOWS_SOUNDS,
  ...STORY_NOTE_SOUNDS,
  ...STORY_GARDENS_SOUNDS,
  ...STORY_HEIGHTS_SOUNDS,
  ...STORY_PLAZA_SOUNDS,
  ...STORY_FOLEY_SOUNDS,
  ...STORY_BED_SOUNDS,
  ...STORY_PREMIERE_SOUNDS,
  ...STORY_PROMENADE_SOUNDS,
  ...STORY_PEAKS_SOUNDS,
  ...STORY_COILWORKS_SOUNDS,
  ...STORY_FAWNFARE_SOUNDS,
  ...STORY_KEEPER_SOUNDS,
  ...STORY_SONG_SOUNDS,
  ...STORY_FINALE_SOUNDS,
  ...STORY_MOMENT_SOUNDS,
  ...STORY_GESTURE_SOUNDS,
} satisfies Record<string, SoundFile>;

/** The files, apart, so a test can see no two use one name. */
export const SOUND_SETS = [
  STORY_COMIC_SOUNDS,
  STAR_SOUNDS,
  STORY_SHALLOWS_SOUNDS,
  STORY_NOTE_SOUNDS,
  STORY_GARDENS_SOUNDS,
  STORY_HEIGHTS_SOUNDS,
  STORY_PLAZA_SOUNDS,
  STORY_PREMIERE_SOUNDS,
  STORY_PROMENADE_SOUNDS,
  STORY_PEAKS_SOUNDS,
  STORY_CHAPTER_1_SOUNDS,
  STORY_QUAKE_SOUNDS,
  STORY_STONE_SOUNDS,
  STORY_FOLEY_SOUNDS,
  STORY_BED_SOUNDS,
  STORY_COILWORKS_SOUNDS,
  STORY_FAWNFARE_SOUNDS,
  STORY_KEEPER_SOUNDS,
  STORY_SONG_SOUNDS,
  STORY_FINALE_SOUNDS,
  STORY_MOMENT_SOUNDS,
  STORY_GESTURE_SOUNDS,
] as const;

export type SoundId = keyof typeof ALL;
/** One that loops behind a scene (sound-beds.ts), and plays no other way. */
export type BedId = keyof typeof STORY_BED_SOUNDS;
export const SOUND_FILES: Readonly<
  Record<BedId, BedFile> & Record<SoundId, SoundFile>
> = ALL;
export const BED_IDS = Object.keys(STORY_BED_SOUNDS) as BedId[];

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
  /**
   * Let these go (a comic's beds, minutes of sound, once it closes): one
   * still on its way is dropped as it arrives, and asked for again anew.
   */
  forget(ids: readonly SoundId[]) {
    for (const id of ids) {
      this.buffers.delete(id);
      this.loading.delete(id);
    }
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
    const wanted = () => this.loading.get(id) === load;
    const load: Promise<void> = fetcher(url)
      .then((bytes) => this.line.run(() => decode(context, bytes)))
      .then((buffer) => {
        this.failed.delete(id);
        if (wanted()) this.buffers.set(id, buffer);
      })
      .catch((error: unknown) => {
        this.failed.add(id);
        // Said in the console (Safari's Web Inspector on an iPhone).
        console.warn(`Sound: ${id} not loaded, its recipe plays`, error);
      })
      .finally(() => {
        if (wanted()) this.loading.delete(id);
      });
    this.loading.set(id, load);
    return load;
  }
}
