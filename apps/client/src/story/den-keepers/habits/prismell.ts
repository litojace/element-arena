/** Prismell: vain; its shell is for the light. */
import {
  move,
  pivot,
  shine,
  WHOLE,
  type KeeperHabit,
  type KeeperMove,
} from "./kit";

const HEAD = ["head", "blink", "tap"],
  /** Its neck, from where its horns turn. */
  NECK_FROM_HORNS = [0, 18] as const,
  SHELL = ["shell", "rainbow", "glints"];

/** Colours come up in its shell and go, slowly. */
const rainbow = (ms: number, most = 0.95) =>
  shine("rainbow", ms, [
    [0.25, most],
    [0.5, most * 0.6],
    [0.72, most],
  ]);
/** Its head and horns, as one, about its neck. */
const headTurns = (
  ms: number,
  stands: Parameters<typeof move>[2],
): KeeperMove[] => [
  move(HEAD, ms, stands),
  move(["horns"], ms, stands, { about: NECK_FROM_HORNS }),
];
/** Its horns in, and out again. */
const horns = (ms: number, within: number, until: number, at = 0) =>
  move(
    ["horns"],
    ms,
    [
      [within, { sx: 0.35, sy: 0.25 }],
      [until, { sx: 0.35, sy: 0.25 }],
    ],
    { at },
  );

export const prismell: KeeperHabit = {
  groups: [
    {
      parts: ["body", ...SHELL, "horns", ...HEAD],
      loop: "breathe",
    },
  ],
  loops: { glints: "twinkle" },
  pivots: {
    ...pivot(HEAD, 26, -20),
    // In the middle of its head: they go in behind it.
    horns: [26, -38],
    ...pivot(SHELL, -10, -20),
    "crawl-horns": [36, -42],
    body: [0, 0],
  },
  blinks: ["blink"],
  tap: {
    face: ["tap"],
    moves: [
      ...headTurns(1000, [
        [0.3, { turn: -14 }],
        [0.75, { turn: -9 }],
      ]),
      rainbow(2000, 0.7),
    ],
  },
  greets: "nods",
  acts: {
    /** Up on its foot, eyes shut, the light in its shell. */
    poses: {
      face: { parts: ["tap"], at: 350, ms: 2000 },
      moves: [
        ...headTurns(2800, [
          [0.2, { turn: -17, y: -3 }],
          [0.8, { turn: -15, y: -3 }],
        ]),
        move(SHELL, 2800, [
          [0.2, { turn: -7, y: -4 }],
          [0.8, { turn: -6, y: -4 }],
        ]),
        rainbow(2800),
      ],
    },
    /** Now one side of it to the light, now the other. */
    glistens: {
      moves: [
        move(SHELL, 2600, [
          [0.25, { turn: 6 }],
          [0.7, { turn: -8, y: -3 }],
        ]),
        ...headTurns(2600, [
          [0.3, { turn: 7 }],
          [0.72, { turn: -9 }],
        ]),
        rainbow(2600, 0.8),
      ],
    },
    feels: { moves: [horns(1500, 0.18, 0.4)] },
    /** At its reflection: near, back a little, near again; yes. */
    admires: {
      cue: true,
      face: { parts: ["tap"], at: 1500, ms: 1300 },
      moves: [
        move(WHOLE, 3000, [
          [0.18, { x: 6 }],
          [0.4, { x: -4 }],
          [0.6, { x: 5 }],
          [0.85, { x: 5 }],
        ]),
        ...headTurns(3000, [
          [0.18, { turn: 9 }],
          [0.4, { turn: -10 }],
          [0.6, { turn: 5 }],
          [0.85, { turn: -7 }],
        ]),
        rainbow(3000, 0.6),
      ],
    },
    /** All of it into its shell; its horns come out first. */
    hides: {
      cue: true,
      moves: [
        horns(3400, 0.07, 0.7),
        shine(
          "horns",
          3400,
          [
            [0.08, 1],
            [0.14, 0],
            [0.62, 0],
            [0.68, 1],
          ],
          { from: 1 },
        ),
        move(HEAD, 3400, [
          [0.12, { x: -30, y: 6, sx: 0.5, sy: 0.5 }],
          [0.66, { x: -30, y: 6, sx: 0.5, sy: 0.5 }],
          [0.86, { x: 2 }],
        ]),
        shine(
          "head",
          3400,
          [
            [0.08, 1],
            [0.12, 0],
            [0.66, 0],
            [0.7, 1],
          ],
          { from: 1 },
        ),
        move(["body"], 3400, [
          [0.13, { x: -8, sx: 0.72, sy: 0.4 }],
          [0.66, { x: -8, sx: 0.72, sy: 0.4 }],
          [0.84, { sx: 1.02, sy: 1.02 }],
        ]),
        move(SHELL, 3400, [
          [0.13, { y: 15 }],
          [0.2, { y: 15, turn: 4 }],
          [0.28, { y: 15, turn: -4 }],
          [0.36, { y: 15 }],
          [0.66, { y: 15 }],
          [0.84, { y: -2 }],
        ]),
      ],
    },
    /** With a lantern's light in it. */
    shines: { cue: true, moves: [rainbow(4200)] },
    nods: {
      cue: true,
      moves: [
        ...headTurns(1300, [
          [0.3, { turn: 9 }],
          [0.65, { turn: -7 }],
        ]),
      ],
    },
  },
};
