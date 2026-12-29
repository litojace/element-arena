/** The recorded lines' mouths, by the sounds of their words. */
import { inMood } from "../../../engine/mood-mouths";
import { mouthAt, type Line } from "../../../engine/speech";
import type { SpokenSound } from "../../../engine/lip-sync";
import type { AnyMood } from "../../../../../apps/client/src/creature-design";
import SOUNDS from "../takes/sounds.json";

/** A line of `takes/sounds.json`, its first word at `at` in its clip. */
export function lineAt(id: keyof typeof SOUNDS, at: number): Line {
  const { words, level, sounds } = SOUNDS[id],
    who = id.split("-").at(-1)!,
    seconds = sounds[sounds.length - 1][2] as number;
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
