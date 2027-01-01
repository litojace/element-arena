/** What steps back where a push is scored: the music says that they run, so
 *  the noises that only say it again are quieter, or gone. */
import type { MusicCue, Sound } from "../../../engine/scene";
import { fromDb } from "../../../sound/dsp";

const GONE = -Infinity;
/** By what makes them (sound/foley.ts, beds.ts), in dB. */
const LOWER: Readonly<Record<string, number>> = {
  // A steady note of its own, in no key.
  "lamp-hum": GONE,
  // Noise that goes on under all of it.
  "box-slides": -6,
  "flour-plowed": -6,
  "oven-fire": -4,
  // Its beat is the music's now.
  steps: -6,
};
/** The sounds of a scene as they are under these cues; outside them nothing
 *  changes. What goes on over an edge is parted there. */
export const underScore = (
  sounds: readonly Sound[],
  cues: readonly MusicCue[],
): Sound[] =>
  sounds.flatMap((sound) => {
    const db = LOWER[sound.kind];
    if (db === undefined || sound.for === undefined) return [sound];
    const ends = sound.at + sound.for;
    const edges = [
      sound.at,
      ends,
      ...cues.flatMap(({ from, to }) => [from, to]),
    ]
      .filter((t) => t >= sound.at && t <= ends)
      .sort((a, b) => a - b);
    return edges.slice(1).flatMap((to, i) => {
      const from = edges[i],
        within = cues.some((it) => from >= it.from && to <= it.to),
        loud = (sound.loud ?? 1) * (within ? fromDb(db) : 1);
      return to - from > 1e-6 && loud > 0
        ? [{ ...sound, at: from, for: to - from, loud }]
        : [];
    });
  });
