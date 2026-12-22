/** Inkpurr: a cat of ink: whole, a stain on a wall, or behind a curtain. */
import { hop, move, wag, type KeeperHabit, type KeeperMoments } from "./kit";

const INK = ["cat", "tail"],
  SELF = ["cat"],
  STAIN = ["wall-stain"],
  EYES = ["wall-eyes"],
  FACE = ["body"];

export const inkpurr: KeeperHabit = {
  groups: [
    { parts: ["puddle"] },
    { parts: ["body", "paw"], name: "cat" },
    { parts: ["tail"] },
  ],
  over: { body: ["blink", "tap"], "wall-eyes": ["wall-blink"] },
  loops: { tail: "sway" },
  pivots: { cat: [0, 0], body: [0, 0], tail: [-28, -14] },
  blinks: ["blink"],
  tap: { face: ["tap"], moves: [hop(SELF, 14)] },
  greets: "swishes",
  acts: {
    melts: {
      moves: [
        move(SELF, 1900, [
          [0.3, { sx: 1.26, sy: 0.5 }],
          [0.52, { sx: 1.26, sy: 0.5 }],
          [0.72, { sx: 0.9, sy: 1.14 }],
          [0.86, { sx: 1.04, sy: 0.96 }],
        ]),
        move(["tail"], 1900, [
          [0.3, { y: 14, sy: 0.6 }],
          [0.52, { y: 14, sy: 0.6 }],
          [0.72, { y: -4 }],
        ]),
      ],
    },
    swishes: {
      moves: [wag(["tail"], 26, 1700, 2), wag(SELF, 4, 1700, 2, { at: 140 })],
    },
    pounces: {
      face: { parts: ["tap"], at: 700, ms: 900 },
      moves: [
        move(INK, 1700, [
          [0.3, { sx: 1.12, sy: 0.76 }],
          [0.42, { x: -2, sx: 1.12, sy: 0.76 }],
          [0.58, { x: 7, y: -16, sx: 0.96, sy: 1.08 }],
          [0.72, { x: 7, sx: 1.08, sy: 0.88 }],
          [0.86, { x: 3 }],
        ]),
      ],
    },
  },
};

const shiver = move(STAIN, 900, [
  [0.2, { sx: 1.1, sy: 0.93 }],
  [0.45, { sx: 0.94, sy: 1.08 }],
  [0.7, { sx: 1.06, sy: 0.96 }],
]);
export const inkOnWall: KeeperMoments = {
  blinks: ["wall-blink"],
  tap: { face: ["wall-blink"], moves: [shiver] },
  greets: "shivers",
  acts: {
    shivers: { moves: [shiver] },
    /** Its eyes swim about in it. */
    looks: {
      moves: [
        move(EYES, 2600, [
          [0.16, { x: -11, y: -3 }],
          [0.4, { x: -11, y: -3 }],
          [0.58, { x: 11, y: 2 }],
          [0.82, { x: 11, y: 2 }],
        ]),
        move(STAIN, 2600, [
          [0.2, { x: -3, sx: 1.04 }],
          [0.62, { x: 3, sx: 1.04 }],
        ]),
      ],
    },
    swells: {
      moves: [
        move([...STAIN, ...EYES], 1800, [
          [0.4, { sx: 1.14, sy: 1.12 }],
          [0.7, { sx: 0.95, sy: 0.96 }],
        ]),
      ],
    },
  },
};

/** Behind its curtain in a wink, and out again to see. */
const duck = move(FACE, 1700, [
  [0.16, { x: -70 }],
  [0.52, { x: -70 }],
  [0.85, { x: 4 }],
]);
export const inkPeeking: KeeperMoments = {
  blinks: ["blink"],
  tap: { face: ["tap"], moves: [duck] },
  greets: "tilts",
  acts: {
    tilts: { moves: [wag(FACE, 9, 1700)] },
    ducks: { moves: [duck] },
    leansOut: {
      face: { parts: ["tap"], at: 400, ms: 1100 },
      moves: [
        move(FACE, 1900, [
          [0.25, { x: 10, turn: 6 }],
          [0.7, { x: 10, turn: 6 }],
        ]),
      ],
    },
  },
};
