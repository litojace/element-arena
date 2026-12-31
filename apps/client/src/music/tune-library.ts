/**
 * A chapter's tune, decoded while the story's screens play it: one at a time
 * (its two parts are about 35 MB, less than a fight's song), and let go as
 * soon as it ends, before a fight's songs decode. Both parts or neither: a
 * mood never changes into nothing.
 */
import { decodeSong, fetchBytes } from "../music-files";
import {
  CHAPTER_TUNES,
  TUNE_PARTS,
  type TuneId,
  type TunePart,
} from "./chapter-tunes";
import { DECODES } from "./decode-line";

export type TuneBuffers = Readonly<Record<TunePart, AudioBuffer>>;

export class TuneLibrary {
  private wanted?: TuneId;
  private buffers?: TuneBuffers;

  /** The parts of `tune`, once both are decoded. */
  ready(tune: TuneId) {
    return this.wanted === tune ? this.buffers : undefined;
  }

  /** Get `tune`; false when it can't be had now (asked for again next time). */
  async load(context: BaseAudioContext, tune: TuneId): Promise<boolean> {
    if (this.ready(tune)) return true;
    this.wanted = tune;
    this.buffers = undefined;
    try {
      const parts = await Promise.all(
        TUNE_PARTS.map(async (part) => {
          const bytes = await fetchBytes(CHAPTER_TUNES[tune].parts[part].url);
          return DECODES.run(async () =>
            // (Left meanwhile: a fight's songs are waiting for the line.)
            this.wanted === tune ? decodeSong(context, bytes) : undefined,
          );
        }),
      );
      const [calm, trouble] = parts;
      if (this.wanted !== tune || !calm || !trouble) return true;
      this.buffers = { calm, trouble };
      return true;
    } catch (error) {
      console.warn(`Music: the tune "${tune}" not loaded`, error);
      return false;
    }
  }

  /** Nothing plays it any more. */
  drop() {
    this.wanted = undefined;
    this.buffers = undefined;
  }
}
