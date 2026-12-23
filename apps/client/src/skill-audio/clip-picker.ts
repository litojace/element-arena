import type { Clip, SoundPart } from "./kit";

/**
 * The gain that plays a clip at a part's level. A mono sound in the middle
 * of a stereo panner loses 3 dB a side; the levels (kits/levels.ts) are what
 * comes out of it, as for the synthesized casts, so that is given back.
 */
export const gainFor = (db: number, clip: Clip) =>
  Math.SQRT2 * 10 ** ((db - clip.db) / 20);

/** Which clip of a part plays now: never the same one twice running. */
export class ClipPicker {
  /** The clip each part played last. */
  private last = new Map<string, string>();

  /** `name`: the part, however its owner tells parts apart. */
  pick(part: SoundPart, name: string, nth: number) {
    const { clips } = part;
    if (part.pick === "nth") return clips[Math.min(nth, clips.length - 1)];
    const others = clips.filter((c) => c !== this.last.get(name));
    const from = others.length ? others : clips;
    const clip = from[Math.floor(Math.random() * from.length)];
    this.last.set(name, clip);
    return clip;
  }
}
