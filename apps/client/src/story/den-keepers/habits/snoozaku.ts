/**
 * Snoozaku: asleep on its cloud. It breathes; now and then it stirs, and
 * sometimes it gets up, half an eye open, and walks in its sleep.
 */
import { move, shine, wag, WHOLE, type KeeperHabit } from "./kit";

const HEAD = ["head"];

export const snoozaku: KeeperHabit = {
  groups: [
    { parts: ["back", "body", "front", ...HEAD], loop: "doze" },
    { parts: ["zz"] },
  ],
  loops: { zz: "rise" },
  seat: {
    stays: ["back", "front"],
    rises: ["body", ...HEAD],
    loop: "float",
    top: 13,
    hop: { long: 46, high: 15 },
    up: "wakes",
  },
  over: { head: ["tap"] },
  pivots: { head: [6, -34] },
  blinks: [],
  tap: { face: ["tap"], moves: [wag(HEAD, -7, 1600)] },
  greets: "nods",
  acts: {
    /** A long stretch, one eye half open; its Zs are over. */
    wakes: {
      cue: true,
      face: { parts: ["tap"], at: 420, ms: 1180 },
      moves: [
        // Back in the act's last moment: it is up by then (puppet.ts).
        shine(
          "zz",
          1600,
          [
            [0.22, 0],
            [0.99, 0],
          ],
          { from: 1 },
        ),
        move(["body"], 1600, [
          [0.35, { sx: 1.05, sy: 0.95, y: 2 }],
          [0.68, { sx: 0.97, sy: 1.08, y: -3 }],
          [0.86, { sx: 1.02, sy: 0.98 }],
        ]),
        move(HEAD, 1600, [
          [0.3, { y: 3, turn: 4 }],
          [0.62, { y: -9, turn: -9 }],
          [0.84, { y: -3, turn: 2 }],
        ]),
      ],
    },
    nods: { moves: [wag(HEAD, 8, 2600)] },
    snuggles: {
      moves: [
        move(WHOLE, 2800, [
          [0.3, { turn: -3, sx: 1.02, sy: 0.97 }],
          [0.65, { turn: 2.4, sx: 0.99, sy: 1.02 }],
        ]),
        move(HEAD, 2800, [
          [0.35, { turn: -7, y: 3 }],
          [0.7, { turn: 5 }],
        ]),
      ],
    },
  },
};
