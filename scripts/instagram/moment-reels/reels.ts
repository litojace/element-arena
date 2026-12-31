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
      { play: [320, 390] },
      { photo: 390, seconds: 1.6 },
      { rewind: [390, 40], by: 12 },
      { play: [40, 595] },
    ],
    captions: [
      { text: "How did the sloth win?", at: 0, until: 3.7, big: true },
      { text: "It’s gardening.", at: 11.6, until: 13.3 },
      { text: "They traded places.", at: 17.3, until: 19.6 },
    ],
    logoUntil: 1.4,
    endCard: 20.3,
    // The swap, and the moment its hammer and numbers are gone.
    punches: [396, 420],
    // "POUND!" would slide out of the picture's right side.
    without: ["combo", "pound"],
    // The rabbit's name clear of the question; the sloth's sprout of the badge.
    leans: [
      { from: 378, to: 390, down: 75 },
      { from: 484, to: 595, down: 45 },
    ],
    camera: { wide: 330, close: 270 },
    voice: {
      take: "hank-sloth",
      lines: [
        { text: "How did the sloth win?", take: [0.05, 1.9], at: 0.2 },
        { text: "Let us go back.", take: [2.5, 3.75], at: 3.95 },
        { text: "The rabbit is attacking.", take: [4.25, 5.8], at: 9.55 },
        { text: "The sloth... is gardening.", take: [5.98, 8.05], at: 11.2 },
        { text: "It has grown a flower.", take: [8.28, 9.85], at: 13.35 },
        { text: "Remember the flower.", take: [10.02, 11.6], at: 15.05 },
        { text: "They trade places.", take: [11.78, 13.3], at: 17.3 },
        { text: "Nature is beautiful.", take: [13.45, 15.2], at: 18.95 },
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
      from: 140,
    },
    // Each pull is a single tick: a photo of the rope, tight, tells who leaves
    // and who holds on; then it happens.
    edit: [
      { play: [140, 212] },
      {
        photo: 212,
        seconds: 2,
        close: {
          card: { x: 60, y: 500, width: 960, height: 1000 },
          at: { x: 470, y: 1067 },
          zoom: 1.17,
          tags: [
            {
              text: "Bye!",
              sound: "story-pop",
              at: 0.3,
              left: 400,
              top: 820,
              arrow: { from: [382, 890], to: [318, 850] },
            },
            {
              text: "Nope.",
              sound: "story-bonk",
              at: 0.75,
              left: 320,
              top: 70,
              arrow: { from: [574, 152], to: [640, 240] },
            },
          ],
        },
      },
      { play: [212, 505] },
      {
        photo: 505,
        seconds: 2,
        close: {
          card: { x: 60, y: 440, width: 960, height: 1100 },
          at: { x: 600, y: 960 },
          zoom: 1.1,
          tags: [
            {
              text: "Bye!",
              sound: "story-pop",
              at: 0.3,
              left: 150,
              top: 130,
              arrow: { from: [350, 200], to: [482, 250] },
            },
            {
              text: "Also no.",
              sound: "story-bonk",
              at: 0.75,
              left: 505,
              top: 830,
              arrow: { from: [650, 1000], to: [472, 985] },
            },
          ],
        },
      },
      { play: [505, 850] },
    ],
    captions: [
      { text: "Just trying to say goodbye.", at: 0, until: 2.3 },
      { text: "Okay, bye!", at: 12.2, until: 14 },
      { text: "Fine.", at: 18.3, until: 19.7 },
      { text: "Goodbye.", at: 22.7, until: 24.5 },
    ],
    counter: { label: "Goodbyes", ticks: [215, 507] },
    punches: [215, 507],
    // The lemur jumps (149 to 169) right under the first line.
    leans: [{ from: 140, to: 176, down: 95 }],
    logoUntil: 1.4,
    logoSide: "right",
    without: ["ultimate's name"],
    endCard: 24.5,
    camera: { wide: 380, close: 290, middle: 1080 },
    voice: {
      take: "hank-goodbye",
      lines: [
        {
          text: "Here we see a traveler, just trying to say goodbye.",
          take: [0, 3.6],
          at: 0.1,
        },
        { text: "It does not go well.", take: [4.15, 5.8], at: 3.85 },
        // The take goes on "From much farther away.": the pulls caught at 270
        // and 299 world units, so it isn't said.
        { text: "A second goodbye.", take: [6.4, 7.65], at: 11.5 },
        { text: "Also no.", take: [9.85, 11.1], at: 14.9 },
        { text: "Fine.", take: [12.2, 13.35], at: 18.3 },
        { text: "Goodbye.", take: [13.5, 14.5], at: 22.7 },
      ],
    },
    song: { name: "pvp-funk", bar: 32, on: 687 },
  },
  // "You're the ref": the film stops with both nearly out, goes back, and lets
  // the viewer call it before it plays on.
  ref: {
    take: {
      of: {
        seed: 1005,
        match: 35,
        picks: ["mystowl", "wombolder"],
        arena: "sandstorm-canyon",
        level: "human",
        steady: true,
      },
      round: 2,
      hero: 1,
      names: ["ghostie_", "snackattack"],
      from: 118,
    },
    edit: [
      { play: [553, 563] },
      { photo: 563, seconds: 1.2 },
      { rewind: [563, 118], by: 12 },
      { play: [118, 563] },
      { photo: 563, seconds: 1.2 },
      { play: [563, 747] },
    ],
    captions: [
      { text: "Who falls first?", at: 0, until: 1.75, big: true },
      { text: "15 seconds earlier", at: 1.95, until: 4.1 },
      { text: "Final call, ref.", at: 17.6, until: 19.2, big: true },
      { text: "Won with 2 health.", at: 19.9, until: 21.8 },
    ],
    // Both clear of the question above and the logo below them.
    leans: [{ from: 540, to: 575, down: 190 }],
    logoUntil: 1.75,
    logoSide: "right",
    endCard: 21.8,
    camera: { wide: 330, close: 270, middle: 980 },
    voice: {
      take: "sam-ref",
      lines: [
        { text: "Who falls first?!", take: [0, 1.35], at: 0.2 },
        { text: "Fifteen seconds earlier...", take: [1.45, 3.5], at: 1.9 },
        { text: "Final call, ref!", take: [3.56, 4.75], at: 17.75 },
        { text: "Won, with TWO health!", take: [4.8, 6.84], at: 19.9 },
      ],
    },
    photoSound: "story-whistle",
    without: ["combo", "ultimate's name"],
    song: { name: "pvp-hero", bar: 88, on: 569 },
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
