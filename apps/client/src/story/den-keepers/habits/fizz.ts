/** Fizz, the yellow twin: cheerful and bold; it starts things. */
import { hop, move, pivot, wag, WHOLE, type KeeperHabit } from "./kit";

const SELF = ["body", "blink", "tap"],
  MIDDLE = [0, -48] as const;

/** Its legs kick out as it goes up. */
const kick = (ms: number, times: number, at = 0) =>
  move(
    ["legs"],
    ms,
    Array.from(
      { length: times },
      (_, i) =>
        [
          [(i + 0.3) / times, { sx: 1.12, sy: 0.74 }],
          [(i + 0.65) / times, { sx: 0.92, sy: 1.12 }],
        ] as const,
    ).flat(),
    { at },
  );

export const fizz: KeeperHabit = {
  groups: [{ parts: ["legs", ...SELF], loop: "bounce" }],
  loops: { legs: "paddle" },
  pivots: { ...pivot(SELF, 0, -44), legs: [0, -44] },
  blinks: ["blink"],
  tap: { face: ["tap"], moves: [hop(WHOLE, 16, 430, 2), kick(860, 2)] },
  greets: "bounces",
  acts: {
    bounces: {
      reach: { side: 0, up: 18 },
      moves: [hop(WHOLE, 18, 460, 3), kick(1380, 3)],
    },
    /** Once round itself, legs flying. */
    twirls: {
      reach: { side: 8, up: 14 },
      face: { parts: ["tap"], at: 200, ms: 1100 },
      moves: [
        move(
          WHOLE,
          1300,
          [
            [0.16, { y: 4, sx: 1.08, sy: 0.9 }],
            [0.5, { y: -14, turn: 190 }],
            [0.82, { y: 2, turn: 360, sx: 1.06, sy: 0.93 }],
          ],
          { about: MIDDLE, ends: { turn: 360 } },
        ),
        kick(1300, 1),
      ],
    },
    giggles: {
      face: { parts: ["tap"], at: 100, ms: 1200 },
      moves: [
        wag(WHOLE, 8, 1300, 5, { about: MIDDLE }),
        wag(["legs"], -10, 1300, 4, { at: 60 }),
      ],
    },
    zips: {
      reach: { side: 24, up: 8 },
      moves: [
        move(
          WHOLE,
          1500,
          [
            [0.16, { x: -6, turn: -8 }],
            [0.36, { x: 24, y: -8, turn: 15 }],
            [0.5, { x: 24, y: -4 }],
            [0.74, { x: -20, y: -8, turn: -14 }],
          ],
          { about: MIDDLE },
        ),
        wag(["legs"], 16, 1500, 2, { at: 60 }),
      ],
    },
    /** Hey, come and see! */
    calls: {
      cue: true,
      face: { parts: ["tap"], at: 80, ms: 1500 },
      moves: [
        move(
          WHOLE,
          1700,
          [
            [0.12, { x: 7, y: -10, turn: 13 }],
            [0.26, { x: 7, y: 0, turn: 10 }],
            [0.4, { x: 7, y: -12, turn: 14 }],
            [0.55, { x: 7, y: 0, turn: 10 }],
            [0.7, { x: 7, y: -10, turn: 13 }],
          ],
          { about: MIDDLE },
        ),
        kick(1700, 3),
      ],
    },
    /** Poke, poke. */
    teases: {
      cue: true,
      face: { parts: ["tap"], at: 100, ms: 1300 },
      moves: [
        move(
          WHOLE,
          1500,
          [
            [0.18, { x: 12, turn: 8 }],
            [0.32, { x: 3 }],
            [0.48, { x: 13, turn: 9 }],
            [0.62, { x: 3 }],
            [0.8, { x: -5, y: -7, turn: -9 }],
          ],
          { about: MIDDLE },
        ),
      ],
    },
  },
};
