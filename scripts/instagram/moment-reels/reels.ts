/** The moment Reels (README.md here): which round each tells and how. Ticks
 * are the round's own (cast-moments.ts); seconds are the Reel's. */
import type { Reel } from "./reel";

export const REELS: Record<string, Reel> = {
  // "How did the sloth win?": it plants a seed, is nearly out, trades places
  // with the bunny, which then stands on it, and that one seed ends it.
  sloth: {
    take: {
      of: {
        seed: 2007,
        match: 6,
        picks: ["mossloth", "astrabun"],
        arena: "tide-pools",
        level: "human",
        steady: true,
      },
      round: 1,
      hero: 0,
      names: ["moonpie_", "nova_xo"],
      from: 40,
    },
    edit: [
      { play: [340, 390] },
      { freeze: 390, seconds: 1 },
      { rewind: [390, 40], by: 12 },
      { play: [40, 390] },
      { freeze: 390, seconds: 1.2 },
      { play: [390, 600] },
    ],
    captions: [
      { text: "How did the sloth win?", at: 0, until: 2.4 },
      { text: "It’s gardening.", at: 10.6, until: 12.4 },
      { text: "They traded places.", at: 17.4, until: 19.6 },
    ],
    logoUntil: 1.4,
    endCard: 20.1,
    camera: { wide: 400, close: 300 },
    song: { track: "pvp-alt", from: 0 },
  },
  // "Goodbye, goodbye": it keeps leaving, and the lemur keeps pulling it back.
  goodbye: {
    take: {
      of: {
        seed: 65,
        match: 6,
        picks: ["coilemur", "pyranda"],
        arena: "crystal-hollow",
        level: "human",
        steady: true,
      },
      round: 1,
      hero: 1,
      names: ["bobatime9", "cloud_bean"],
      from: 165,
    },
    edit: [
      { play: [165, 218] },
      { freeze: 218, seconds: 0.5 },
      { play: [218, 510] },
      { freeze: 510, seconds: 0.5 },
      { play: [510, 850] },
    ],
    captions: [
      { text: "Just trying to say goodbye.", at: 0, until: 2.2 },
      { text: "Okay, bye!", at: 9.7, until: 11.5 },
      { text: "Fine.", at: 14.3, until: 15.7 },
      { text: "Goodbye.", at: 18.7, until: 20.5 },
    ],
    counter: { label: "Goodbyes", ticks: [222, 514] },
    logoUntil: 1.4,
    logoSide: "right",
    endCard: 20.5,
    camera: { wide: 380, close: 290 },
    song: { track: "pvp-alt", from: 0 },
  },
  // "You're the ref": the film stops with both nearly out, goes back, and lets
  // the viewer call it before it plays on.
  ref: {
    take: {
      of: {
        seed: 103,
        match: 34,
        picks: ["wombolder", "tidefin"],
        arena: "shifting-ruins",
        level: "human",
        steady: true,
      },
      round: 5,
      hero: 1,
      names: ["snackattack", "splashy_k"],
      from: 40,
    },
    edit: [
      { play: [455, 483] },
      { freeze: 483, seconds: 1.2 },
      { rewind: [483, 40], by: 12 },
      { play: [40, 483] },
      { freeze: 483, seconds: 1.2 },
      { play: [483, 660] },
    ],
    captions: [
      { text: "Who falls first?", at: 0, until: 2.1 },
      { text: "15 seconds earlier", at: 2.2, until: 4.4 },
      { text: "Final call, ref.", at: 18, until: 19.6 },
      { text: "Won with 2 health.", at: 20.3, until: 22.2 },
    ],
    logoUntil: 1.4,
    endCard: 22.2,
    camera: { wide: 380, close: 290 },
    song: { track: "pvp", from: 0 },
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
