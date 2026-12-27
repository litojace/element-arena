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

/** Whom the bunny is dealing with, from then on: one at a time, so that both can be
 * read on a phone. The bird fires in from outside the picture, and comes into it
 * for its shot at the fruit and for the last duel. How much of the court is seen
 * hardly changes: a picture that keeps moving in and out is hard to follow. */
const KEEPS: Keep[] = [
  {
    from: -OPENS,
    who: ["me", "p4"],
    closest: 720,
    reach: 104,
    leads: { y: [0.33, 0.65] },
  },
  { from: 1.8, who: ["me", "p2"], closest: 760, leads: { x: [0.2, 0.73] } },
  { from: 3, who: ["me", "p2", "p4"], closest: 740 },
  // The bird is out of it, over them, not half in.
  {
    from: 3.8,
    who: ["me", "p3"],
    closest: 720,
    reach: 200,
    leads: { y: [0.33, 0.52] },
  },
  { from: 5.5, who: ["me", "p4"], closest: 720 },
  { from: 6.2, who: ["me"], closest: 720 },
  { from: 7.1, who: ["me", "p4"], closest: 720 },
  { from: 9.3, who: ["me"] },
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
  seconds: 13.2,
  warm: 40,
  cues: [],
  blow: ROUND.outs[2].at + OPENS,
  plates: 1.7,
  camera: {
    closest: 680,
    widest: 760,
    keeps: KEEPS.map((keep) => ({ ...keep, from: keep.from + OPENS })),
  },
};

export const ROSTER_SCENES: Record<string, Scene> = {
  "roster-last": LAST_STANDING,
};
