/** The moment Reels (README.md here): which round each tells and how. Ticks
 * are the round's own (cast-moments.ts); seconds are the Reel's. */
import type { Reel } from "./reel";

export const REELS: Record<string, Reel> = {
  // "How did the sloth win?": it plants a seed, is nearly out, and trades
  // places with the wombat, which then stands on it.
  sloth: {
    take: {
      of: {
        seed: 108,
        match: 66,
        picks: ["wombolder", "mossloth"],
        arena: "classic",
        level: "human",
        steady: true,
      },
      round: 2,
      hero: 1,
      names: ["tofu_tank", "zzzbunny"],
      from: 40,
    },
    edit: [{ play: [40, 560] }],
    captions: [],
    logoUntil: 2,
    endCard: 20,
    camera: { wide: 520, close: 400 },
    song: { track: "pvp-alt", from: 0 },
  },
  // "Goodbye, goodbye": it keeps leaving, and the lemur keeps pulling it back.
  goodbye: {
    take: {
      of: {
        seed: 41,
        match: 28,
        picks: ["halcyra", "coilemur"],
        arena: "neon-rooftop",
        level: "human",
        steady: true,
      },
      round: 3,
      hero: 0,
      names: ["cloud_bean", "bobatime9"],
      from: 40,
    },
    edit: [{ play: [40, 500] }],
    captions: [],
    logoUntil: 2,
    endCard: 20,
    camera: { wide: 500, close: 380 },
    song: { track: "pvp-alt", from: 0 },
  },
};

export function reelOf(name: string): Reel {
  const reel = REELS[name];
  if (!reel)
    throw new Error(
      `no moment Reel "${name}": ${Object.keys(REELS).join(", ")}`,
    );
  return reel;
}
