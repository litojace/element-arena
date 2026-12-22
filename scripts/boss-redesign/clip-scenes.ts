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
/** Its anger, chapter by chapter: calm, then each change and a while after it. */
const ANGER = {
  words: "Calm, then the second chapter begins, then the last",
  seconds: 10,
  health: 0.8,
  beats: [
    { at: 2, health: 0.6 },
    { at: 6, health: 0.3 },
  ],
};
/** In the lantern light at the middle of the yard. */
const LANTERN_YARD = {
  from: [760, 400] as [number, number],
  raiders: [
    [740, 640],
    [930, 590],
  ] as [number, number][],
};
const INKPURR = { boss: "gloomshade", ...LANTERN_YARD } as const;
/** Its running ink in one chapter: at rest, then drifting. */
const inkRuns = (chapter: string, health: number): Scene => ({
  ...INKPURR,
  words: `The ink that runs off it in the ${chapter} chapter`,
  seconds: 6,
  health,
  beats: [],
  copies: [],
  drifts: { to: [900, 430], leaves: 2.4, returns: 4.4 },
  near: { x: 315, y: 45, width: 225, height: 150 },
});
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
  "cragmuff-anger": { ...CRAGMUFF, ...ANGER, ...OPEN_FLOOR },
  "inkpurr-ink-1": inkRuns("first", 0.9),
  "inkpurr-ink-2": inkRuns("second", 0.55),
  "inkpurr-ink-3": inkRuns("last", 0.28),
  "inkpurr-ink-copies": {
    ...inkRuns("last", 0.28),
    words: "The last chapter, copies out: only its shadow gives it away",
    from: [430, 610],
    raiders: [
      [560, 780],
      [700, 740],
    ],
    drifts: undefined,
    near: { x: 250, y: 75, width: 225, height: 160 },
    copies: [
      [240, 620],
      [620, 560],
      [470, 400],
    ],
  },
  "inkpurr-warnings": {
    ...INKPURR,
    words: "The last chapter: a curse, then a pulse",
    seconds: 5,
    health: 0.28,
    copies: [],
    beats: [
      { at: 0.4, attack: "curse" },
      { at: 2.6, attack: "pulse" },
    ],
  },
  "inkpurr-anger": { ...INKPURR, ...ANGER },
  "inkpurr-attacks": {
    ...INKPURR,
    words: "A lunge, hands, a lantern snuffed, and a split",
    seconds: 13,
    health: 1,
    beats: [
      { at: 0.4, attack: "lunge" },
      { at: 3.2, attack: "hands" },
      { at: 6.6, attack: "snuff" },
      { at: 9.4, attack: "split" },
    ],
  },
  "inkpurr-last-chapter": {
    ...INKPURR,
    words: "The last chapter: a curse, a pulse, and his defeat",
    seconds: 11,
    health: 0.3,
    beats: [
      { at: 0.4, attack: "curse" },
      { at: 3.6, attack: "pulse" },
      { at: 7, health: 0 },
    ],
  },
};
