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
/** On open floor in the middle of its arena, the raiders in front of it. */
const MIDDLE_FLOOR = {
  from: [800, 440] as [number, number],
  raiders: [
    [770, 690],
    [960, 660],
  ] as [number, number][],
};
/** It keeps its place, its face to raiders on its lower right. */
const FACE_TO_FACE = {
  stays: true,
  raiders: [
    [960, 600],
    [800, 690],
  ] as [number, number][],
};
const TIDELOTL = { boss: "tidewyrm", ...MIDDLE_FLOOR } as const;
const SNOOZAKU = { boss: "somnara", ...MIDDLE_FLOOR } as const;
const PRISMELL = { boss: "prismatail", ...MIDDLE_FLOOR } as const;
const CRAGMUFF = { boss: "grumblecrag", ...RUN_UP } as const;
const LUMIWICK = { boss: "emberwing", ...MIDDLE_FLOOR } as const;
const TWINS = {
  boss: "storm-twins",
  from: [735, 510] as [number, number],
  partner: [925, 510] as [number, number],
  // Below them, so both faces are seen.
  raiders: [
    [830, 690],
    [930, 700],
  ] as [number, number][],
  stays: true,
} as const;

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
  "cragmuff-crown": {
    ...CRAGMUFF,
    words:
      "A walk and a charge in chapter 1, a slam in chapter 2, then chapter 3",
    seconds: 10,
    health: 0.8,
    beats: [
      { at: 1.2, attack: "charge" },
      { at: 4.6, health: 0.55 },
      { at: 5.8, attack: "slam" },
      { at: 8, health: 0.3 },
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
  "inkpurr-tell": {
    ...INKPURR,
    words:
      "He drifts into the lantern light, across from a copy, and out again",
    seconds: 6,
    health: 0.9,
    beats: [],
    phone: { width: 667, height: 375 },
    from: [1000, 240],
    raiders: [
      [1100, 425],
      [1270, 410],
    ],
    drifts: { to: [1175, 210], leaves: 0.6, returns: 4.2 },
    copies: [
      [1365, 210],
      [1010, 60],
    ],
    near: { x: 240, y: 50, width: 255, height: 190 },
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
  "inkpurr-fight": {
    ...INKPURR,
    words: "He walks, puts out a lantern, curses, is angry, and is found out",
    seconds: 10,
    health: 0.6,
    copies: [],
    drifts: { to: [860, 430], leaves: 0.1, returns: 99 },
    watches: true,
    beats: [
      { at: 1.4, attack: "snuff" },
      { at: 3.9, attack: "curse" },
      { at: 6, health: 0.3 },
      { at: 8, exposed: 3 },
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
  "tidelotl-anger": { ...TIDELOTL, ...ANGER, ...FACE_TO_FACE },
  "tidelotl-attacks": {
    ...TIDELOTL,
    words: "A wave, bubbles, a tail slam, then a dive and back up",
    seconds: 13,
    health: 1,
    beats: [
      { at: 0.4, attack: "wave" },
      { at: 3.4, attack: "bubbles" },
      { at: 6, attack: "slam" },
      { at: 8.6, attack: "dive" },
      { at: 10.1, walks: [1010, 490] },
    ],
  },
  "tidelotl-stranded": {
    ...TIDELOTL,
    words:
      "Its dive is led onto an island: the bubble bursts, the castle dries",
    seconds: 8.5,
    health: 1,
    // The one it follows waits on the lower left island, and steps off as the
    // splash locks.
    raiders: [
      [740, 590],
      [470, 645],
    ],
    beats: [
      { at: 1.5, attack: "dive" },
      { at: 2.95, walks: [600, 790] },
    ],
  },
  "tidelotl-last-chapter": {
    ...TIDELOTL,
    words: "The last chapter: high tide, an undertow, and its defeat",
    seconds: 12,
    health: 0.3,
    beats: [
      { at: 0.4, attack: "hightide" },
      { at: 4.4, attack: "undertow" },
      { at: 8, health: 0 },
    ],
  },
  "snoozaku-anger": { ...SNOOZAKU, ...ANGER, awake: true, ...FACE_TO_FACE },
  "snoozaku-attacks": {
    ...SNOOZAKU,
    words: "A lullaby, a nightcap slam, dream bubbles, falling stars",
    seconds: 12.5,
    health: 1,
    awake: true,
    beats: [
      { at: 0.4, attack: "lullaby" },
      { at: 3.6, attack: "tail-splash" },
      { at: 6.4, attack: "dream-bubbles" },
      { at: 9.4, attack: "falling-stars" },
    ],
  },
  "snoozaku-slams": {
    ...SNOOZAKU,
    words: "The nightcap slam to its left, then away from us",
    seconds: 6,
    health: 0.6,
    awake: true,
    raiders: [
      [560, 560],
      [900, 330],
    ],
    beats: [
      { at: 0.4, attack: "tail-splash", raider: 0 },
      { at: 3.4, attack: "tail-splash", raider: 1 },
    ],
  },
  "snoozaku-nightmare": {
    ...SNOOZAKU,
    words: "A dream, stepped wrong: the nightmare out of its net",
    seconds: 6.5,
    health: 0.6,
    beats: [
      { at: 0.4, attack: "dream-sequence" },
      { at: 4, attack: "nightmare" },
    ],
  },
  "snoozaku-last-chapter": {
    ...SNOOZAKU,
    words: "The last chapter: falling stars, a thunder snore, and its defeat",
    seconds: 11.5,
    health: 0.3,
    awake: true,
    beats: [
      { at: 0.4, attack: "falling-stars" },
      { at: 3.6, attack: "whale-song" },
      { at: 7.6, health: 0 },
    ],
  },
  "prismell-anger": { ...PRISMELL, ...ANGER, ...FACE_TO_FACE },
  "prismell-attacks": {
    ...PRISMELL,
    words: "A lance of light, its fan, a crushing halo, a refraction",
    seconds: 12.5,
    health: 1,
    beats: [
      { at: 0.4, attack: "prism-lance" },
      { at: 3.4, attack: "fan-display" },
      { at: 6.4, attack: "halo-crush" },
      { at: 9.4, attack: "refraction" },
    ],
  },
  "prismell-last-chapter": {
    ...PRISMELL,
    words: "The last chapter: a glare, its fan, and its defeat",
    seconds: 11,
    health: 0.3,
    beats: [
      { at: 0.4, attack: "glare" },
      { at: 3.6, attack: "fan-display" },
      { at: 7, health: 0 },
    ],
  },
  "lumiwick-balloon": {
    ...LUMIWICK,
    ...FACE_TO_FACE,
    words:
      "It toasts its marshmallow, rains embers, throws a ring, then loses its temper",
    seconds: 13,
    health: 1,
    beats: [
      { at: 5, attack: "ember-rain" },
      { at: 7.6, attack: "flame-ring" },
      { at: 10.2, health: 0.3 },
    ],
  },
  "lumiwick-anger": {
    ...LUMIWICK,
    ...ANGER,
    ...FACE_TO_FACE,
    // Lower on the screen: it climbs as it roars, its flame with it.
    raiders: [
      [960, 560],
      [800, 650],
    ],
  },
  "lumiwick-attacks": {
    ...LUMIWICK,
    words: "Embers falling, a gust, a ring of flame, a dive",
    seconds: 12.5,
    health: 1,
    // The dive carries it off, so it comes last.
    stays: 9.6,
    beats: [
      { at: 0.4, attack: "ember-rain" },
      { at: 3.4, attack: "wing-gust" },
      { at: 6.2, attack: "flame-ring" },
      { at: 9.4, attack: "dive-bomb" },
    ],
  },
  "lumiwick-last-chapter": {
    ...LUMIWICK,
    words: "The last chapter: the floor scorched, a ring, and its defeat",
    stays: true,
    seconds: 11,
    health: 0.3,
    beats: [
      { at: 0.4, attack: "scorched-earth" },
      { at: 3.6, attack: "flame-ring" },
      { at: 6.6, health: 0 },
    ],
  },
  "twins-anger": {
    ...TWINS,
    ...ANGER,
  },
  "twins-attacks": {
    ...TWINS,
    words: "The beam between them, chain lightning, a static field, a rush",
    stays: 12,
    seconds: 15,
    health: 1,
    beats: [
      { at: 0.4, attack: "link-beam" },
      { at: 6, attack: "chain-lightning" },
      { at: 9, attack: "static-field" },
      { at: 12, attack: "twin-rush" },
    ],
  },
  "twins-together": {
    ...TWINS,
    words: "What the two do at once: a mirrored charge, a short circuit",
    seconds: 16,
    variant: "ascendant",
    health: 0.3,
    beats: [
      { at: 0.4, attack: "mirror-charge" },
      { at: 8, attack: "short-circuit" },
    ],
  },
  "twins-link-near": {
    ...TWINS,
    from: [765, 510],
    partner: [895, 510],
    words: "Close together: they hold on by their crooks, then are caught out",
    seconds: 8,
    health: 1,
    beats: [
      { at: 0.4, attack: "link-beam" },
      { at: 5, opens: 1.6 },
    ],
  },
  "twins-link-far": {
    ...TWINS,
    from: [650, 510],
    partner: [990, 510],
    words: "Far apart: the rope from crook to crook",
    seconds: 5,
    health: 1,
    beats: [{ at: 0.4, attack: "link-beam" }],
  },
  "twins-link-bent": {
    ...TWINS,
    from: [650, 510],
    partner: [990, 510],
    words: "Far apart, the rope bent round a post",
    seconds: 5,
    health: 0.6,
    beats: [{ at: 0.4, attack: "link-beam" }],
  },
  "twins-fight": {
    ...TWINS,
    words: "Link Beam, the last chapter begins, one falls and gets up",
    seconds: 10,
    health: 0.6,
    beats: [
      { at: 0.2, attack: "link-beam" },
      { at: 4, health: 0.3 },
      { at: 7.2, falls: 1.4 },
    ],
  },
  "twins-defeat": {
    ...TWINS,
    words: "Beaten: what the two of them do then",
    seconds: 3.4,
    health: 0.3,
    beats: [{ at: 0.5, health: 0 }],
  },
  "twins-last-chapter": {
    ...TWINS,
    words: "The last chapter: polarity, a thunderclap, and their defeat",
    seconds: 12,
    health: 0.3,
    beats: [
      { at: 0.4, attack: "polarity" },
      { at: 4.6, attack: "thunderclap" },
      { at: 8, health: 0 },
    ],
  },
};
