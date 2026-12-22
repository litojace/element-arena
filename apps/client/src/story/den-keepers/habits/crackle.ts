/** Crackle, the blue twin: grumpy, careful, wants to be let alone. */
import { move, pivot, wag, WHOLE, type KeeperHabit } from "./kit";

const SELF = ["body", "blink", "tap"],
  MIDDLE = [0, -48] as const;

export const crackle: KeeperHabit = {
  groups: [{ parts: ["legs", ...SELF], loop: "hover" }],
  loops: { legs: "dangle" },
  pivots: { ...pivot(SELF, 0, -44), legs: [0, -44] },
  blinks: ["blink"],
  tap: {
    face: ["tap"],
    moves: [
      move(
        WHOLE,
        900,
        [
          [0.25, { x: -7, turn: -9 }],
          [0.6, { x: -4, turn: 5 }],
        ],
        { about: MIDDLE },
      ),
    ],
  },
  greets: "nods",
  acts: {
    /** Down, flat, and up again when it must. */
    sighs: {
      face: { parts: ["blink"], at: 300, ms: 1700 },
      moves: [
        move(WHOLE, 2500, [
          [0.2, { y: -5, sx: 0.96, sy: 1.05 }],
          [0.45, { y: 6, sx: 1.12, sy: 0.84 }],
          [0.72, { y: 6, sx: 1.12, sy: 0.84 }],
        ]),
      ],
    },
    grumbles: {
      face: { parts: ["tap"], at: 60, ms: 1100 },
      moves: [
        wag(WHOLE, 5, 1300, 6, { about: MIDDLE }),
        wag(["legs"], 9, 1300, 3),
      ],
    },
    stretches: {
      reach: { side: 4, up: 12 },
      moves: [
        move(["legs"], 2600, [
          [0.35, { sx: 0.8, sy: 1.34 }],
          [0.65, { sx: 0.8, sy: 1.34 }],
          [0.8, { sx: 1.14, sy: 0.8 }],
        ]),
        move(WHOLE, 2600, [
          [0.35, { y: -12 }],
          [0.65, { y: -12, turn: 4 }],
          [0.82, { y: 2 }],
        ]),
      ],
    },
    /** This way, that way: is it safe? */
    checks: {
      moves: [
        move(
          WHOLE,
          2200,
          [
            [0.16, { x: -4, turn: -12 }],
            [0.4, { x: -4, turn: -12 }],
            [0.58, { x: 4, turn: 11 }],
            [0.82, { x: 4, turn: 11 }],
          ],
          { about: MIDDLE },
        ),
      ],
    },
    /** All right then. */
    nods: {
      cue: true,
      moves: [
        move(
          WHOLE,
          1200,
          [
            [0.28, { y: 5, turn: 9 }],
            [0.52, { turn: -3 }],
            [0.76, { y: 4, turn: 7 }],
          ],
          { about: MIDDLE },
        ),
      ],
    },
    /** No. No, no. */
    refuses: {
      cue: true,
      face: { parts: ["blink"], at: 150, ms: 1600 },
      moves: [
        move(
          WHOLE,
          1900,
          [
            [0.14, { x: -8, turn: -13 }],
            [0.32, { x: -8, turn: 11 }],
            [0.5, { x: -8, turn: -11 }],
            [0.68, { x: -8, turn: 8 }],
          ],
          { about: MIDDLE },
        ),
      ],
    },
    /** Enough! */
    snaps: {
      cue: true,
      face: { parts: ["tap"], at: 60, ms: 1300 },
      moves: [
        move(
          WHOLE,
          1500,
          [
            [0.14, { x: -5, sx: 0.94, sy: 1.04 }],
            [0.28, { x: 13, turn: 12, sx: 1.08, sy: 0.96 }],
            [0.42, { x: 9, turn: 4 }],
            [0.56, { x: 13, turn: 11 }],
            [0.74, { x: -4, turn: -5 }],
          ],
          { about: MIDDLE },
        ),
        wag(["legs"], 14, 1500, 4),
      ],
    },
  },
};
