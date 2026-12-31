/** Pyranda's paper bag heaped with chestnuts, as props/chestnuts.ts draws it
 *  from the front and a little from above, in its units, about the middle of
 *  its paper: light kraft, a rim cut in points, its walls creased. */
import { at, sheet, turned, type Spot } from "../engine/mesh";
import type { Look, Mark, Piece, Thing } from "../engine/thing";
import { NUT_INK, nutPiece } from "./chestnut";

/** Half as wide and as deep, at which height. */
const WALL: readonly (readonly [y: number, wide: number, deep: number])[] = [
  [-13.8, 15.5, 8.6],
  [-13.2, 17.6, 10],
  [-12, 19.2, 11],
  [-10, 20, 11.5],
  [-5, 19.4, 11.3],
  [0, 18.8, 11],
  [6, 19.2, 11.2],
  [13, 20, 11.6],
];
/** Square, with round corners: more is more of a box. */
const SQUARE = 3.6;
const RIM = { high: 14.8, points: 1.9, every: 10 } as const;

const ROUND = 160;
/** Once round it, `k` from 0 in the middle of its front. */
function round(k: number): readonly [x: number, z: number] {
  const a = 2 * Math.PI * k,
    [s, c] = [Math.sin(a), Math.cos(a)],
    far = (Math.abs(s) ** SQUARE + Math.abs(c) ** SQUARE) ** (-1 / SQUARE);
  return [s * far, c * far];
}
function halfAt(y: number) {
  const next = Math.max(
      1,
      WALL.findIndex(([up]) => up >= y),
    ),
    [a, b] = [WALL[next - 1], WALL[next]],
    k = (y - a[0]) / (b[0] - a[0]);
  return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] as const;
}
const onWall = (k: number, y: number, out = 0): Spot => {
  const [x, z] = round(k),
    [wide, deep] = halfAt(Math.min(y, 13));
  return [x * (wide + out), y, z * (deep + out)];
};
/** How high the rim is there: points all round, as far apart on every side. */
const rimAt = (k: number) => {
  const [x, , z] = onWall(k, 13),
    side = Math.abs(x) / 20 >= Math.abs(z) / 11.6 ? z - 5 : x,
    off = Math.abs(((side / RIM.every) % 1) + (side < 0 ? 1 : 0) - 0.5) * 2;
  return RIM.high + RIM.points * (1 - 2 * off);
};
const PAPER: Look = {
    ...{ flat: "#f9d799", shade: "#dcae68", light: "#ffe9b8" },
    ...{ shadeAt: 0.2, lightAt: 0.72, soft: 0.2, inside: "#b98d55" },
  },
  DARK: Look = { flat: "#6b3114", shade: "#5a2a12" };
const row = (place: (k: number) => Spot) =>
  Array.from({ length: ROUND }, (_, i) => place(i / ROUND));
const paper: Piece = {
    name: "paper",
    mesh: sheet(
      [
        row(() => [0, -13.9, 0]),
        ...WALL.map(([y]) => row((k) => onWall(k, y))),
        row((k) => onWall(k, rimAt(k))),
      ],
      true,
    ),
    look: PAPER,
  },
  /** Under the nuts: more of them, in the dark. */
  heap: Piece = {
    ...{ name: "heap", body: "nuts", look: DARK },
    mesh: sheet(
      [row((k) => onWall(k, 11, -0.6)), row(() => [0, 12.5, 0])],
      true,
    ),
  };
/** Each: where, and its turn. The three in front and the two on top are the
 *  drawing's. */
const NUTS = [
  ...([[-12.6, 17.2, 3.6, -36] as const, [0, 18.6, 4.4, 3] as const] as const),
  ...([
    [12.6, 17.4, 3.6, 34] as const,
    [-7, 23.6, -1.4, -12] as const,
  ] as const),
  ...([[8, 23.2, -1.4, 140] as const, [-12, 17, -3.4, -30] as const] as const),
  ...([[1, 18.4, -3.8, 20] as const, [12.6, 17, -3.4, 48] as const] as const),
] as const;
const nuts = NUTS.map(([x, y, z, turn], i) => {
  const own = turned({ z: turn, x: z < -2 ? -18 : 12, y: z < -2 ? 180 : 0 });
  return nutPiece(`nut ${i}`, (spot) => at(x, y, z)(own(spot)));
});

/** Lines of the drawing, on the paper's front, and the same on its back. */
const front = (line: readonly (readonly [number, number])[], back = false) =>
  line.map(([x, y]): Spot => {
    const [wide, deep] = halfAt(Math.max(-13.8, Math.min(13, y))),
      z = deep * Math.max(0, 1 - Math.abs(x / wide) ** SQUARE) ** (1 / SQUARE);
    return back ? [-x, y, -z] : [x, y, z];
  });
const CREASES = [
  [
    [-17, -4],
    [-12.4, -2],
    [-9, 0.6],
    [-7, 3.4],
  ],
  [
    [-17.4, -8],
    [-12.6, -7.3],
    [-9, -5.7],
    [-6, -3.4],
  ],
  [
    [17, -4],
    [12.4, -2],
    [9, 0.6],
    [7, 3.4],
  ],
  [
    [17.4, -8],
    [12.6, -7.3],
    [9, -5.7],
    [6, -3.4],
  ],
  [
    [-2.6, -7],
    [-1.6, -9],
    [-1.2, -11.6],
  ],
] as const;
const marks: Mark[] = [
  // (The points' own shade, a hand lower.)
  {
    ...{ color: NUT_INK, wide: 1.2, much: 0.28 },
    line: Array.from({ length: 241 }, (_, i) =>
      onWall(i / 240, rimAt(i / 240) - 5.4, 0.05),
    ),
  },
  ...[false, true].flatMap((back) => [
    ...CREASES.map((line): Mark => ({
      ...{ color: NUT_INK, wide: 1.2, much: 0.42 },
      line: front(line, back),
    })),
    {
      ...{ color: "#ffffff", wide: 2.2, much: 0.65 },
      line: front(
        [
          [-16.4, 7.6],
          [-15.6, -1],
        ],
        back,
      ),
    },
  ]),
];
export const nutBag: Thing = {
  ...{ unit: 1 / 1.7, ink: { color: NUT_INK, wide: 2.1, inner: 1.7 } },
  pieces: [paper, heap, ...nuts],
  marks,
  grips: {
    ...{ "rim left": [-19.5, 13, 0], "rim right": [19.5, 13, 0] },
    ...{ "left side": [-18.8, 0, 0], "right side": [18.8, 0, 0] },
    ...{ front: [0, 0, 11], foot: [0, -13.9, 0] },
  },
  // (It is full of nuts, most of them under those one sees.)
  weight: [0, 1, 0],
};
