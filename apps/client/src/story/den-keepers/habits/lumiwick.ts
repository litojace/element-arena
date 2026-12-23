/** Lumiwick: a paper lantern on the air, and a show-off. */
import {
  move,
  shine,
  wag,
  WHOLE,
  type KeeperHabit,
  type KeeperMove,
} from "./kit";

const RIBBONS = ["ribbon-far", "ribbon-near"],
  MIDDLE = [0, -46] as const;
/** How lit its paper is at rest (den-keepers.css). */
const LIT = 0.4;

/** Its flame, `size` times as tall at `offset`. */
const flame = (
  ms: number,
  sizes: readonly (readonly [offset: number, size: number])[],
  at = 0,
) =>
  move(
    ["wick"],
    ms,
    sizes.map(([offset, size]) => [
      offset,
      { sx: 1 + (size - 1) * 0.45, sy: size },
    ]),
    { at },
  );
const lit = (
  ms: number,
  levels: readonly (readonly [offset: number, opacity: number])[],
  at = 0,
) => shine("warm", ms, levels, { at, from: LIT });
const halo = (
  ms: number,
  sizes: readonly (readonly [offset: number, size: number])[],
  at = 0,
) =>
  move(
    ["halo"],
    ms,
    sizes.map(([offset, k]) => [offset, { sx: k, sy: k }]),
    { at },
  );
/** Its long ribbon flies out behind a quick move. */
const streams = (ms: number, deg: number, at = 0) =>
  wag(["ribbon-near"], deg, ms, 2, { at });

/** Once round in the air, over where it was, head over hem. */
const ROUND = 26;
const loop: KeeperMove = {
  parts: WHOLE,
  ms: 1700,
  frames: Array.from({ length: 25 }, (_, i) => {
    const t = i / 24,
      a = Math.PI * 2 * (t - Math.sin(Math.PI * 2 * t) / (Math.PI * 4)),
      x = Math.sin(a) * ROUND,
      y = -(1 - Math.cos(a)) * ROUND;
    return {
      offset: t,
      transform: `translate(${x.toFixed(1)}px, ${(y + MIDDLE[1]).toFixed(1)}px) rotate(${((-a * 180) / Math.PI).toFixed(1)}deg) translate(0px, ${-MIDDLE[1]}px)`,
    };
  }),
};

export const lumiwick: KeeperHabit = {
  groups: [{ parts: ["halo", "wick", ...RIBBONS, "body"], loop: "lantern" }],
  over: { body: ["warm", "blink", "tap", "sleepy"] },
  always: ["warm"],
  loops: {
    wick: "flame",
  },
  pivots: {
    body: [0, -20],
    wick: [0, -18],
    halo: [0, -46],
    // At their roots, under the paper.
    "ribbon-near": [-21, -33],
    "ribbon-far": [9, -31],
  },
  blinks: ["blink"],
  tap: {
    face: ["tap"],
    moves: [
      move(WHOLE, 700, [
        [0.4, { y: -18, turn: -6 }],
        [0.75, { y: -4, turn: 4 }],
      ]),
      flame(1500, [
        [0.25, 1.9],
        [0.55, 1.2],
      ]),
      lit(2000, [
        [0.2, 1],
        [0.7, 0.9],
      ]),
    ],
  },
  greets: "beams",
  acts: {
    loops: {
      reach: { side: ROUND, up: ROUND * 2 },
      face: { parts: ["tap"], at: 150, ms: 2000 },
      moves: [
        loop,
        streams(1900, 34, 150),
        flame(1900, [
          [0.3, 1.6],
          [0.7, 1.8],
        ]),
      ],
    },
    /** Breathes in, and out: the flame jumps. */
    puffs: {
      moves: [
        move(
          WHOLE,
          1700,
          [
            [0.34, { y: 3, sx: 0.9, sy: 0.94 }],
            [0.5, { y: -9, sx: 1.16, sy: 1.1 }],
            [0.72, { y: -3, sx: 0.98, sy: 1.02 }],
          ],
          { about: MIDDLE },
        ),
        flame(1700, [
          [0.34, 0.6],
          [0.5, 2.3],
          [0.72, 1.4],
        ]),
        lit(1700, [
          [0.34, 0.1],
          [0.5, 1],
          [0.75, 0.8],
        ]),
        halo(1700, [
          [0.34, 0.8],
          [0.52, 1.6],
        ]),
      ],
    },
    /** A draught: the flame all but goes out, and stands up again. */
    flickers: {
      moves: [
        flame(2100, [
          [0.12, 0.7],
          [0.22, 1.1],
          [0.4, 0.4],
          [0.56, 0.5],
          [0.72, 1.9],
          [0.86, 1.2],
        ]),
        lit(2100, [
          [0.2, 0.3],
          [0.45, 0.05],
          [0.72, 0.95],
        ]),
        streams(1500, 12),
      ],
    },
    /** To and fro as if it hung on a hook, slower and slower. */
    sways: {
      moves: [
        move(
          WHOLE,
          2600,
          [
            [0.16, { turn: -8 }],
            [0.4, { turn: 7 }],
            [0.62, { turn: -4 }],
            [0.82, { turn: 2 }],
          ],
          { about: [0, -78] },
        ),
        streams(2600, 16, 80),
      ],
    },
    /** Up on a breath of air, and down like a leaf. */
    drifts: {
      reach: { side: 14, up: 24 },
      moves: [
        move(
          WHOLE,
          3200,
          [
            [0.3, { x: -8, y: -24, turn: -7 }],
            [0.52, { x: 13, y: -15, turn: 10 }],
            [0.76, { x: -8, y: -6, turn: -7 }],
          ],
          { about: MIDDLE },
        ),
        streams(3200, 24, 100),
      ],
    },
    /** Low and dim, nodding off; then it flares awake. */
    dozes: {
      reach: { side: 4, up: 16 },
      face: { parts: ["sleepy"], at: 500, ms: 3000 },
      moves: [
        move(WHOLE, 4600, [
          [0.2, { y: 6, turn: 4 }],
          [0.45, { y: 9, turn: 9 }],
          [0.66, { y: 8, turn: 6 }],
          [0.76, { y: -16, turn: -7 }],
          [0.88, { y: -5, turn: 4 }],
        ]),
        lit(4600, [
          [0.18, 0],
          [0.68, 0],
          [0.76, 1],
          [0.9, 0.8],
        ]),
        flame(4600, [
          [0.18, 0.5],
          [0.68, 0.4],
          [0.76, 2.4],
          [0.88, 1.5],
        ]),
      ],
    },
    /** Look at me: side to side, brighter each time. */
    showsOff: {
      reach: { side: 18, up: 10 },
      face: { parts: ["tap"], at: 200, ms: 1900 },
      moves: [
        move(
          WHOLE,
          2200,
          [
            [0.14, { x: -16, y: -6, turn: -14 }],
            [0.36, { x: 16, y: -9, turn: 14 }],
            [0.58, { x: -15, y: -9, turn: -13 }],
            [0.8, { x: 9, y: -5, turn: 9 }],
          ],
          { about: MIDDLE },
        ),
        streams(2200, 30),
        flame(2200, [
          [0.3, 1.7],
          [0.6, 2],
        ]),
      ],
    },
    /** A light for whoever comes by. */
    beams: {
      cue: true,
      face: { parts: ["tap"], at: 200, ms: 1500 },
      moves: [
        move(WHOLE, 1900, [
          [0.3, { y: -8, turn: 7 }],
          [0.7, { y: -7, turn: 5 }],
        ]),
        lit(1900, [
          [0.25, 1],
          [0.75, 1],
        ]),
      ],
    },
  },
};
