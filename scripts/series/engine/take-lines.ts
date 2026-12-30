/** The recorded lines' mouths, by the sounds of their words. */
import type { AnyMood } from "../../../apps/client/src/creature-design";
import type { SpokenSound } from "./lip-sync";
import { inMood } from "./mood-mouths";
import { mouthAt, type Line } from "./speech";

/** One take of an episode's takes/sounds.json. */
export interface TakeSounds {
  words: string;
  level: readonly number[];
  sounds: readonly (readonly (string | number)[])[];
}
/** A take, said from `at` on. Its name ends in its speaker's (episode 3), or
 *  has it second: `ep4-voltkit-freeze`. */
export function lineOfTake(
  { words, level, sounds }: TakeSounds,
  { id, who, at }: { id: string; who: string; at: number },
): Line {
  const seconds = sounds[sounds.length - 1][2] as number;
  return {
    ...{ id, who, text: words, at, until: at + seconds },
    take: {
      ...{ seconds, lead: 0, phrases: [[0, seconds]], mouth: "" },
      spoken: { words, level, sounds: sounds as unknown as SpokenSound[] },
    },
  };
}
/** The mouth it gives its speaker at `t`, or `quiet`. */
export function saying<Quiet>(
  line: Line,
  t: number,
  quiet: Quiet,
  mood: AnyMood = "normal",
) {
  const mouth = mouthAt(t, line.who, [line]);
  return mouth && typeof mouth === "object" ? inMood(mouth, mood) : quiet;
}
