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
      { play: [72, 290] },
      { freeze: 290, seconds: 1 },
      { play: [290, 590] },
    ],
    captions: [
      { text: "How did the sloth win?", at: 0, until: 2.4 },
      { text: "It’s gardening.", at: 4.6, until: 6.4 },
      { text: "They traded places.", at: 9.7, until: 11.7 },
      { text: "Still gardening.", at: 12.4, until: 14 },
    ],
    lean: { from: 285, to: 316, px: 110 },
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
        seed: 32,
        match: 53,
        picks: ["coilemur", "mystowl"],
        arena: "crystal-hollow",
        level: "human",
        steady: true,
      },
      round: 1,
      hero: 1,
      names: ["bobatime9", "cloud_bean"],
      from: 44,
    },
    edit: [
      { play: [44, 62] },
      { freeze: 62, seconds: 0.5 },
      { play: [62, 328] },
      { freeze: 328, seconds: 0.5 },
      { play: [328, 620] },
    ],
    captions: [
      { text: "Just trying to say goodbye.", at: 0, until: 2.4 },
      { text: "Okay, bye!", at: 6, until: 7.8 },
      { text: "Fine.", at: 10.8, until: 12.4 },
      { text: "Goodbye.", at: 13.9, until: 15.7 },
    ],
    counter: { label: "Goodbyes", ticks: [59, 325] },
    logoUntil: 1.5,
    endCard: 15.8,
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
      { text: "Real ones block the door with it.", at: 3.2, until: 6.2 },
      { text: "Bad idea.", at: 12.2, until: 13.8 },
      { text: "Science.", at: 15.6, until: 17 },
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
