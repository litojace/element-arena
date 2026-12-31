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
      from: 75,
    },
    edit: [
      { play: [320, 390] },
      { freeze: 390, seconds: 1 },
      { rewind: [390, 75], by: 12 },
      { play: [75, 390] },
      { freeze: 390, seconds: 1.2 },
      { play: [390, 420] },
      { freeze: 420, seconds: 1 },
      { play: [420, 590] },
    ],
    captions: [
      { text: "How did the sloth win?", at: 0, until: 3.2 },
      { text: "It’s gardening.", at: 10, until: 11.8 },
      { text: "They traded places.", at: 16.9, until: 19.2 },
    ],
    logoUntil: 1.4,
    endCard: 20.3,
    without: ["combo"],
    camera: { wide: 330, close: 270 },
    voice: {
      take: "hank-sloth",
      lines: [
        { text: "How did the sloth win?", take: [0.05, 1.9], at: 0.2 },
        { text: "Let us go back.", take: [2.5, 3.75], at: 3.1 },
        { text: "The rabbit is attacking.", take: [4.25, 5.8], at: 7.9 },
        { text: "The sloth... is gardening.", take: [5.98, 8.05], at: 9.6 },
        { text: "It has grown a flower.", take: [8.28, 9.85], at: 12 },
        { text: "Remember the flower.", take: [10.02, 11.6], at: 13.9 },
        { text: "They trade places.", take: [11.78, 13.3], at: 16.95 },
        { text: "Nature is beautiful.", take: [13.45, 15.2], at: 18.6 },
      ],
    },
    song: { name: "lobby-stroll", bar: 24, on: 396 },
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
      from: 170,
    },
    edit: [
      { play: [170, 218] },
      { freeze: 218, seconds: 0.5 },
      { play: [218, 510] },
      { freeze: 510, seconds: 0.5 },
      { play: [510, 850] },
    ],
    captions: [
      { text: "Just trying to say goodbye.", at: 0, until: 1.6 },
      { text: "Okay, bye!", at: 9.7, until: 11.5 },
      { text: "Fine.", at: 14.3, until: 15.7 },
      { text: "Goodbye.", at: 18.7, until: 20.5 },
    ],
    counter: { label: "Goodbyes", ticks: [218, 510] },
    logoUntil: 1.4,
    logoSide: "right",
    without: ["ultimate's name"],
    endCard: 20.5,
    camera: { wide: 380, close: 290, middle: 1080 },
    voice: {
      take: "hank-goodbye",
      lines: [
        {
          text: "Here we see a traveler, just trying to say goodbye.",
          take: [0, 3.6],
          at: 0.1,
        },
        { text: "It does not go well.", take: [4.15, 5.8], at: 4 },
        // The take goes on "From much farther away.": the pulls caught at 270
        // and 299 world units, so it isn't said.
        { text: "A second goodbye.", take: [6.4, 7.65], at: 9 },
        { text: "Also no.", take: [9.85, 11.1], at: 12.5 },
        { text: "Fine.", take: [12.2, 13.35], at: 14.3 },
        { text: "Goodbye.", take: [13.5, 14.5], at: 18.7 },
      ],
    },
    song: { name: "pvp-funk", bar: 32, on: 687 },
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
      { play: [466, 483] },
      { freeze: 483, seconds: 1.2 },
      { rewind: [483, 40], by: 12 },
      { play: [40, 483] },
      { freeze: 483, seconds: 1.2 },
      { play: [483, 660] },
    ],
    captions: [
      { text: "Who falls first?", at: 0, until: 1.9 },
      { text: "15 seconds earlier", at: 1.95, until: 4.1 },
      { text: "Final call, ref.", at: 17.6, until: 19.2 },
      { text: "Won with 2 health.", at: 19.9, until: 21.8 },
    ],
    logoUntil: 1.4,
    endCard: 21.8,
    camera: { wide: 330, close: 270, middle: 960 },
    voice: {
      take: "sam-ref",
      lines: [
        { text: "Who falls first?!", take: [0, 1.35], at: 0.2 },
        { text: "Fifteen seconds earlier...", take: [1.45, 3.5], at: 1.9 },
        { text: "Final call, ref!", take: [3.56, 4.75], at: 17.75 },
        { text: "Won, with TWO health!", take: [4.8, 6.84], at: 19.9 },
      ],
    },
    song: { name: "pvp-hero", bar: 88, on: 494 },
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
