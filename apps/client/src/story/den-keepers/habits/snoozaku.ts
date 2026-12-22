/** Snoozaku: asleep. It breathes; now and then it stirs in its sleep. */
import { move, wag, WHOLE, type KeeperHabit } from "./kit";

const HEAD = ["head"];

export const snoozaku: KeeperHabit = {
  groups: [
    { parts: ["back", "body", "front", ...HEAD], loop: "doze" },
    { parts: ["zz"] },
  ],
  loops: { zz: "rise" },
  over: { head: ["tap"] },
  pivots: { head: [6, -34] },
  blinks: [],
  tap: { face: ["tap"], moves: [wag(HEAD, -7, 1600)] },
  greets: "nods",
  acts: {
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
