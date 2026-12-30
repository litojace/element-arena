/** The moment Reels (README.md here): which round each tells and how. Ticks
 * are the round's own (cast-moments.ts); seconds are the Reel's. */
import type { Reel } from "./reel";

export const REELS: Record<string, Reel> = {
  // "How did the sloth win?": it plants a seed, is nearly out, trades places
  // with the tortoise, which then stands on it, and a seed ends it.
  sloth: {
    take: {
      of: {
        seed: 43,
        match: 23,
        picks: ["terradon", "mossloth"],
        arena: "shifting-ruins",
        level: "human",
        steady: true,
      },
      round: 2,
      hero: 1,
      names: ["tofu_tank", "zzzbunny"],
      from: 72,
    },
    edit: [
      { play: [415, 460] },
      { rewind: [460, 72], by: 12 },
      { play: [72, 286] },
      { freeze: 286, seconds: 1 },
      { play: [286, 590] },
    ],
    captions: [
      { text: "How did the sloth win?", at: 0, until: 2.4 },
      { text: "It’s gardening.", at: 4.6, until: 6.4 },
      { text: "They traded places.", at: 9.7, until: 11.7 },
      { text: "Still gardening.", at: 12.4, until: 14 },
    ],
    mark: { x: 633, y: 412, from: 131, to: 286 },
    logoUntil: 1.5,
    endCard: 17,
    camera: { wide: 460, close: 340 },
    song: { track: "pvp-alt", from: 0 },
  },
  // "Goodbye, goodbye": it keeps leaving, and the lemur keeps pulling it back.
  goodbye: {
    take: {
      of: {
        seed: 44,
        match: 4,
        picks: ["coilemur", "pyranda"],
        arena: "classic",
        level: "human",
        steady: true,
      },
      round: 3,
      hero: 1,
      names: ["bobatime9", "cloud_bean"],
      from: 126,
    },
    edit: [
      { play: [126, 145] },
      { freeze: 145, seconds: 0.4 },
      { play: [145, 408] },
      { freeze: 408, seconds: 0.4 },
      { play: [408, 772] },
    ],
    captions: [
      { text: "Just trying to say goodbye.", at: 0, until: 2.4 },
      { text: "Okay, bye!", at: 5.6, until: 7.4 },
      { text: "Fine.", at: 11.2, until: 12.8 },
      { text: "Goodbye.", at: 17.8, until: 19.2 },
    ],
    counter: { label: "Goodbyes", ticks: [142, 405] },
    logoUntil: 1.5,
    endCard: 19.2,
    camera: { wide: 460, close: 340 },
    song: { track: "pvp-alt", from: 0 },
  },
  // "It fights with its butt": nearly out, the wombat ends it with its rump.
  butt: {
    take: {
      of: {
        seed: 42,
        match: 16,
        picks: ["voltkit", "wombolder"],
        arena: "ember-forge",
        level: "expert",
        steady: true,
      },
      round: 3,
      hero: 1,
      names: ["nova_xo", "moonpie_"],
      from: 62,
    },
    edit: [{ play: [62, 672] }],
    captions: [
      { text: "This wombat fights with its butt.", at: 0, until: 2.8 },
    ],
    logoUntil: 1.5,
    endCard: 17,
    camera: { wide: 460, close: 340 },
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
