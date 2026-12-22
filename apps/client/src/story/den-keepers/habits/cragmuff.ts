/** Cragmuff: snorts, stamps, butts the air. */
import { hop, move, wag, WHOLE, type KeeperHabit } from "./kit";

const HEAD = ["head"];

export const cragmuff: KeeperHabit = {
  groups: [{ parts: ["body", ...HEAD], loop: "breathe" }],
  over: { head: ["blink", "tap"] },
  pivots: { head: [22, -52], body: [0, 0] },
  blinks: ["blink"],
  tap: { face: ["tap"], moves: [hop(WHOLE, 6, 420), wag(HEAD, 11, 760, 2)] },
  greets: "nods",
  acts: {
    snorts: {
      face: { parts: ["tap"], at: 420, ms: 700 },
      moves: [
        move(HEAD, 1500, [
          [0.26, { turn: -13 }],
          [0.4, { turn: 12, x: 3 }],
          [0.52, { turn: 4 }],
          [0.64, { turn: 11, x: 3 }],
        ]),
        move(WHOLE, 1500, [
          [0.26, { x: -5, sx: 0.98, sy: 1.03 }],
          [0.4, { x: 5, sx: 1.03, sy: 0.96 }],
          [0.64, { x: 4 }],
        ]),
      ],
    },
    stamps: {
      moves: [
        hop(WHOLE, 9, 480, 2),
        move(HEAD, 960, [
          [0.25, { turn: -8 }],
          [0.45, { turn: 9 }],
          [0.75, { turn: -6 }],
          [0.92, { turn: 6 }],
        ]),
      ],
    },
    /** A wool shake, from the shoulders to the horns. */
    shakes: {
      moves: [wag(WHOLE, 4, 1300, 4), wag(HEAD, 12, 1300, 4, { at: 90 })],
    },
    butts: {
      moves: [
        move(WHOLE, 1400, [
          [0.35, { x: -9, sx: 1.02, sy: 0.97 }],
          [0.5, { x: 12, sx: 1.03 }],
          [0.62, { x: 6 }],
        ]),
        move(HEAD, 1400, [
          [0.35, { turn: 16 }],
          [0.5, { turn: 10 }],
          [0.7, { turn: -8 }],
        ]),
      ],
    },
    nods: {
      cue: true,
      moves: [
        move(HEAD, 1100, [
          [0.25, { turn: 12 }],
          [0.5, { turn: -5 }],
          [0.72, { turn: 9 }],
        ]),
      ],
    },
  },
};
