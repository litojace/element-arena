// What the pictures for the owner say about each boss.
import type { RaidBossId } from "../../packages/shared/src/raid-roster";

/** The five pictures of a boss's ladder, as boss-form.ts names them. */
export const RUNGS = ["1", "2", "3", "3gilded", "3ascendant"] as const;
export type Rung = (typeof RUNGS)[number];
export const RUNG_NAMES: Record<Rung, string> = {
  1: "Phase 1: calm",
  2: "Phase 2: annoyed",
  3: "Phase 3: furious",
  "3gilded": "Gilded, phase 3",
  "3ascendant": "Ascendant, phase 3",
};
export interface BossWords {
  name: string;
  /** What the new drawing brings from the painting. */
  design: string;
  ladder: Record<Rung, string>;
}
export const WORDS: Partial<Record<RaidBossId, BossWords>> = {
  grumblecrag: {
    name: "Cragmuff",
    design:
      "Cream wool in curled locks, amber spiral horns, a heavy brow, a woolly topknot, split hooves. The crescent on its chest stays where it is.",
    ladder: {
      1: "Neat wool, amber horns.",
      2: "Brow down, one corner of the mouth up. The seams in its rock wake and it snorts steam.",
      3: "Teeth bared, wool on end, horns cracked through with embers, molten seams.",
      "3gilded":
        "The same temper in gold: gilded is the color of the whole boss.",
      "3ascendant":
        "The same temper in the Ascendant's night colors, with its ring.",
    },
  },
  gloomshade: {
    name: "Inkpurr",
    design:
      "Glossy ink with light turning in it, gold along the edges, tall lilac ears, sleepy eyes, a fanged grin, a thick tail that pours up to the moon.",
    ladder: {
      1: "Sleepy eyes, a smug grin.",
      2: "Ears going back, narrow pupils, one fang out. The first tongues of ink climb off his back.",
      3: "Ears flat, slit pupils, a hiss. A crest of boiling ink, and hot light rising inside him.",
      "3gilded": "The same temper in gold and plum.",
      "3ascendant":
        "The same temper in the Ascendant's night colors, with its ring.",
    },
  },
};
export function wordsOf(boss: string): BossWords {
  const words = WORDS[boss as RaidBossId];
  if (!words)
    throw Error(`no words for "${boss}": one of ${Object.keys(WORDS)}`);
  return words;
}
