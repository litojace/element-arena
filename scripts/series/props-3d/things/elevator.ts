/** The glass elevator of episode 3: a zinc frame round clear glass, two sliding
 *  doors, a lit ceiling. Who rides in it stands between its two halves. */
import type { Look, Piece, Thing } from "../engine/thing";
import { SET, setInk, span, ZINC } from "./roof-set";

const { wide, deep, tall } = SET.cab,
  [X, Z] = [wide / 2, deep / 2];
const GLASS: Look = { flat: "#baf0ff", shade: "#a6def2", much: 0.14 },
  SHINE: Look = { flat: "#ffffff", shade: "#eefaff", much: 0.26 },
  LAMP: Look = { flat: "#f2feff", shade: "#f2feff" },
  PLATE: Look = { ...ZINC, flat: "#8b91ad", light: "#aab0ca" };
const DIM = "#858bab",
  TOP = 14,
  LOW = 10,
  POST = 6,
  FLOOR = 1.5,
  /** The doors: how thick, how far before the frame, how far they slide. */
  PANE = { thick: 4.5, before: 2, slides: 0.86 };

/** A bar: brighter along its upper or left edge, darker along the other. */
function metal(name: string, mesh: Piece["mesh"], look = ZINC): Piece {
  const [wide, tall, deep] = ([0, 1, 2] as const).map((k) => {
      const all = mesh.points.map((p) => p[k]);
      return {
        from: Math.min(...all),
        size: Math.max(...all) - Math.min(...all),
      };
    }),
    lying = Math.max(wide.size, deep.size) > tall.size,
    across = lying ? tall : wide.size < deep.size ? deep : wide,
    axis = lying ? 1 : across === deep ? 2 : 0,
    bright = { ...look, flat: look.light ?? look.flat },
    dim = { ...look, flat: DIM };
  return {
    ...{ name, mesh, look, thin: true },
    paints: (spot) => {
      const k = (spot[axis] - across.from) / across.size,
        down = lying ? 1 - k : k;
      return down < 0.24 ? bright : down > 0.76 ? dim : undefined;
    },
  };
}
/** A pane with one slanting shine from its top down to its left foot. */
const pane = (
  name: string,
  mesh: Piece["mesh"],
  across: 0 | 2,
  from: number,
  size: number,
): Piece => ({
  ...{ name, mesh, look: GLASS, glass: true },
  paints: (spot) => {
    const k = (spot[across] - from) / size - (0.2 * spot[1]) / tall;
    return k > -0.02 && k < 0.2 ? SHINE : undefined;
  },
});
const posts = (z: number, name: string) =>
  [-1, 1].map((side) =>
    metal(
      `${name} post ${side}`,
      span(
        [side * X - (side > 0 ? POST : 0), side * X + (side > 0 ? 0 : POST)],
        [LOW, tall - TOP],
        [z, z + POST],
      ),
    ),
  );
/** All round it, over and under the glass. */
const rails = (
  name: string,
  x: readonly [number, number],
  z: readonly [number, number],
) => [
  metal(`${name} top`, span(x, [tall - TOP, tall], z)),
  metal(`${name} foot`, span(x, [0, LOW], z)),
];
const behind: Piece[] = [
  metal("floor", span([-X, X], [0.3, FLOOR], [-Z, Z]), PLATE),
  metal("ceiling", span([-X, X], [tall - 3, tall], [-Z, Z])),
  metal(
    "lamp",
    span([-X * 0.6, X * 0.6], [tall - 4.4, tall - 3], [-Z * 0.4, Z * 0.4]),
    LAMP,
  ),
  ...posts(-Z, "back"),
  ...rails("back", [-X, X], [-Z, -Z + 3]),
  ...rails("left", [-X, -X + 3], [-Z, Z]),
  ...rails("right", [X - 3, X], [-Z, Z]),
  metal("back bar", span([-1.6, 1.6], [LOW, tall - TOP], [-Z, -Z + 3.2])),
  pane(
    "back glass",
    span([-X, X], [LOW, tall - TOP], [-Z + 1, -Z + 1.4]),
    0,
    -X,
    wide,
  ),
  ...[-1, 1].flatMap((side) => [
    metal(
      `side bar ${side}`,
      span(
        [side * X - 1.6 - side * 1.6, side * X + 1.6 - side * 1.6],
        [LOW, tall - TOP],
        [-1.6, 1.6],
      ),
    ),
    pane(
      `side glass ${side}`,
      span(
        [side * (X - 1.4), side * (X - 1)].toSorted((a, b) => a - b) as [
          number,
          number,
        ],
        [LOW, tall - TOP],
        [-Z, Z],
      ),
      2,
      -Z,
      deep,
    ),
  ]),
];
/** `open` from 0 (shut) to 1. */
function door(side: -1 | 1, open: number): Piece[] {
  const slid = side * open * PANE.slides * X,
    [inner, outer] = [slid, slid + side * X],
    [low, high] = [LOW, tall - TOP],
    z = [Z + PANE.before, Z + PANE.before + PANE.thick] as const,
    from = (a: number, b: number) => [Math.min(a, b), Math.max(a, b)] as const;
  const bar = (
    name: string,
    x: readonly [number, number],
    y: readonly [number, number],
  ): Piece => ({
    ...metal(`door ${side} ${name}`, span(x, y, z)),
    body: `door ${side}`,
  });
  return [
    // (Those that meet are thin: shut doors hide little of a face.)
    bar("meets", from(inner, inner + side * 1.8), [low, high]),
    bar("outer", from(outer - side * 4, outer), [low, high]),
    bar("top", from(inner, outer), [high - 4, high]),
    bar("foot", from(inner, outer), [low, low + 4]),
    pane(
      `door ${side} glass`,
      span(from(inner, outer), [low, high], [z[0] + 2, z[0] + 2.4]),
      0,
      Math.min(inner, outer),
      X,
    ),
  ];
}
const before = (open: number): Piece[] => [
  ...rails("front", [-X, X], [Z - 2, Z + 1]),
  ...posts(Z - POST, "front"),
  ...door(-1, open),
  ...door(1, open),
];
const HALVES = {
  whole: (open: number) => [...behind, ...before(open)],
  behind: () => behind,
  before,
} as const;
/** `open` from 0 to 1. Paint "behind", then who is in it, then "before". */
export const elevator = (
  open: number,
  half: keyof typeof HALVES = "whole",
): Thing => ({
  ...setInk,
  pieces: HALVES[half](open),
  weight: [0, tall / 2, 0],
  grips: { floor: [0, FLOOR, 0], doorway: [0, FLOOR, Z] },
});
