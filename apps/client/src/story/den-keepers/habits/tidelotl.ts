/** Tidelotl: a small king in its tub, or out in its bubble. */
import {
  hop,
  move,
  wag,
  WHOLE,
  type KeeperHabit,
  type KeeperMoments,
} from "./kit";

const LOTL = ["lotl"],
  BUBBLE = ["bubble"];

export const tidelotl: KeeperHabit = {
  groups: [
    { parts: ["back"] },
    { parts: ["gills", "body"], loop: "soak", name: "lotl" },
    { parts: ["front"] },
    { parts: ["paw"] },
  ],
  seat: {
    stays: ["back", "front"],
    rises: [...LOTL, "paw"],
    overRim: ["paw"],
    // Its bubble leaves the foam, and is clear of the tub before it sinks.
    top: 32,
    hop: { long: 124, high: 38 },
  },
  over: { body: ["blink", "tap"], bubble: ["bubble-blink", "bubble-tap"] },
  pivots: { lotl: [0, -30], paw: [26, -26] },
  blinks: ["blink"],
  tap: {
    face: ["tap"],
    moves: [hop(LOTL, 11, 640), wag(["paw"], -34, 900, 2)],
  },
  greets: "orders",
  acts: {
    /** Up out of the water, and a royal wave. */
    orders: {
      face: { parts: ["tap"], at: 250, ms: 1500 },
      moves: [
        move(LOTL, 2000, [
          [0.2, { y: -10, turn: -4 }],
          [0.5, { y: -7, turn: 4 }],
          [0.75, { y: -10, turn: -3 }],
        ]),
        wag(["paw"], -32, 1700, 3, { at: 200 }),
      ],
    },
    dips: {
      moves: [
        move(LOTL, 2200, [
          [0.24, { y: 15 }],
          [0.5, { y: 17 }],
          [0.66, { y: -12, sx: 0.97, sy: 1.05 }],
          [0.84, { y: 4 }],
        ]),
      ],
    },
    rocks: {
      moves: [wag(LOTL, 9, 1900, 2), wag(WHOLE, 1.8, 1900, 2, { at: 120 })],
    },
  },
};

export const tidelotlOut: KeeperMoments = {
  blinks: ["bubble-blink"],
  tap: { face: ["bubble-tap"], moves: [hop(BUBBLE, 12, 640)] },
  greets: "nods",
  acts: {
    nods: { moves: [wag(BUBBLE, 9, 1500, 2)] },
    bounces: { moves: [hop(BUBBLE, 14, 520, 3)] },
  },
};
