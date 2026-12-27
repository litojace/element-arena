/**
 * Reel 1's fight: the last seconds of a real round between four of the game's
 * bots (round.ts), the one tools/last-standing-search.ts found under this seed.
 * Nobody in it is placed or told what to do; only the camera is ours.
 */
import { OPENS } from "./openings";
import type { Keep, Scene } from "./scene";

/** Seconds into its round that the first shot starts, after the opening. */
const JOINS = 9.5;

/** What happens in it, in seconds after the opening. The bunny is "me". */
export const ROUND = {
  /** The bunny is down to a sliver, one against three. */
  sliver: 0.3,
  /** Each knock-out, and who is out: the fruit, the wombat, the bird. */
  outs: [
    { who: "p2", at: 3.5 },
    { who: "p3", at: 5.5 },
    { who: "p4", at: 9 },
  ],
  /** The bird's ultimate takes nearly all the bunny has. */
  lance: 8.67,
} as const;

/** Whom the bunny is dealing with, from then on. */
const KEEPS: Keep[] = [
  [-OPENS, "me", "p4"],
  [0.5, "me"],
  [1.7, "me", "p4", "p2"],
  [3.7, "me", "p4", "p3"],
  [5.7, "me", "p4"],
  [9.3, "me"],
];

const LAST_STANDING: Scene = {
  seed: 6523,
  battle: {
    kind: "pvp",
    mode: "ffa",
    arena: "neon-rooftop",
    fighters: [
      ["plume", "halcyra"],
      ["biscuit", "sunbara"],
      ["pebble", "wombolder"],
      ["mochi_", "astrabun"],
    ],
    // Anybody can fall.
    floors: [0, 0, 0, 0],
  },
  round: { joins: JOINS - OPENS, sees: "p4" },
  seconds: 12.9,
  warm: 40,
  cues: [],
  blow: ROUND.outs[2].at + OPENS,
  plates: 1.7,
  camera: {
    closest: 540,
    widest: 920,
    keeps: KEEPS.map(([at, ...seats]) => [at + OPENS, ...seats]),
  },
};

export const ROSTER_SCENES: Record<string, Scene> = {
  "roster-last": LAST_STANDING,
};
