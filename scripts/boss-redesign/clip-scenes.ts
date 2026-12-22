// The clips of a boss's fight: what it does, second by second.
import type { Scene } from "./page/raid-clip";

/** A long run to the lower left pillar, the target past it. */
const RUN_UP = {
  from: [270, 330] as [number, number],
  raiders: [
    [800, 690],
    [690, 760],
  ] as [number, number][],
};
/** On open floor between the pillars, the raiders in front of it. */
const OPEN_FLOOR = {
  from: [650, 440] as [number, number],
  raiders: [
    [640, 760],
    [860, 690],
  ] as [number, number][],
};
const CRAGMUFF = { boss: "grumblecrag", ...RUN_UP } as const;

export const SCENES: Record<string, Scene> = {
  "cragmuff-pillar": {
    ...CRAGMUFF,
    words: "Charge, into a pillar, dizzy with the core open, then a slam",
    seconds: 8,
    health: 1,
    beats: [
      { at: 0.4, attack: "charge" },
      { at: 5.6, attack: "slam" },
    ],
  },
  "cragmuff-last-chapter": {
    ...CRAGMUFF,
    words: "The last chapter begins, a slam, a volley, and its defeat",
    seconds: 9.1,
    health: 0.4,
    ...OPEN_FLOOR,
    beats: [
      { at: 0.4, health: 0.32 },
      { at: 2, attack: "slam" },
      { at: 4.4, attack: "volley" },
      { at: 6.4, health: 0 },
    ],
  },
  "cragmuff-gilded": {
    ...CRAGMUFF,
    words: "Gilded, in the second chapter: an eruption, then a charge",
    seconds: 5.5,
    health: 0.6,
    gilded: true,
    beats: [
      { at: 0.4, attack: "eruption" },
      { at: 2.6, attack: "charge" },
    ],
  },
  "cragmuff-ascendant": {
    ...CRAGMUFF,
    words: "Ascendant: its charge, dizzy, a slam, and its defeat",
    seconds: 10.5,
    health: 0.3,
    variant: "ascendant",
    beats: [
      { at: 0.4, attack: "charge" },
      { at: 5.4, attack: "slam" },
      { at: 7.8, health: 0 },
    ],
  },
};
