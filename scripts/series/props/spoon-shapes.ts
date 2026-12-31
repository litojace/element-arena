/**
 * What is seen of the spoon from anywhere, as flat shapes: its outline, its
 * rim, its hollow, where the light from above does not reach and where it is
 * brightest, and lines of its grain. Points in cm in the picture, its grip at
 * (0, 0). They only tell the shapes; spoon-in-view.ts paints them.
 */
import { hullOf } from "../engine/hull";
import {
  HOLLOW,
  LIP,
  OUTSIDE,
  sliceAt,
  type Skin,
  type Spot,
} from "./spoon-form";
import { seenIn, type Seen, type SpoonView } from "./spoon-view";

export type Point = readonly [x: number, y: number];
/** Pieces that together are one shape, all the same way round. */
export type Shape = Point[][];
export interface SpoonShapes {
  /** Its wood inside its ink line, which is INK wide, half of it past the edge. */
  outline: Shape;
  shade: Shape;
  bright: Shape;
  /** Its rim, all round its hollow: none if that looks away from us. */
  rim: Shape;
  /** The line it opens at, and in it what the light does not reach. */
  hollow?: { edge: Point[]; dark: Shape; lit: Shape };
  grain: { outside: Point[][]; inside: Point[][] };
}
export const INK = 0.95;
/** Toward the lamps: above us, a little to the left and before it. */
const LIGHT: Seen = (() => {
  const [x, y, near] = [-0.42, -0.74, 0.52],
    long = Math.hypot(x, y, near);
  return [x / long, y / long, near / long];
})();
const dot = (a: Seen, b: Seen) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

interface Corner {
  at: Seen;
  /** How much of what is asked for it has: over 0 it is in. */
  has: number;
}
/** What of a piece has some of it: cut where that ends. */
function cutTo(piece: readonly Corner[]): Point[] {
  const kept: Point[] = [];
  piece.forEach((a, i) => {
    const b = piece[(i + 1) % piece.length];
    if (a.has >= 0) kept.push([a.at[0], a.at[1]]);
    if (a.has >= 0 !== b.has >= 0) {
      const k = a.has / (a.has - b.has);
      kept.push([
        a.at[0] + (b.at[0] - a.at[0]) * k,
        a.at[1] + (b.at[1] - a.at[1]) * k,
      ]);
    }
  });
  return kept;
}
/** Where a skin that looks at us has more than nothing of `asked`. */
function where(
  { spots, looks }: Skin,
  see: (spot: Spot) => Seen,
  asked: (look: Seen, spot: Spot) => number,
): Shape {
  const corners = spots.map((row, i) =>
    row.map((spot, j): Corner => {
      const look = see(looks[i][j]);
      return { at: see(spot), has: Math.min(look[2], asked(look, spot)) };
    }),
  );
  const shape: Shape = [];
  for (let i = 1; i < corners.length; i++)
    for (let j = 1; j < corners[i].length; j++) {
      const [a, b, d, e] = [
        corners[i - 1][j - 1],
        corners[i - 1][j],
        corners[i][j],
        corners[i][j - 1],
      ];
      for (const piece of [
        [a, b, d],
        [a, d, e],
      ]) {
        const kept = cutTo(piece);
        if (kept.length > 2) shape.push(kept);
      }
    }
  return shape;
}
/** Slice by slice, each with the two after it, so that no gap is between; so
 *  far `within` its edge. (Its very ends are one point each: they look nowhere.) */
function outlineIn(see: (spot: Spot) => Seen, within: number): Shape {
  const rows = OUTSIDE.spots.slice(1, -1).map((row, i) =>
    row.map((spot, j) => {
      const look = OUTSIDE.looks[i + 1][j],
        [x, y] = see([
          spot[0] - look[0] * within,
          spot[1] - look[1] * within,
          spot[2] - look[2] * within,
        ]);
      return { x, y };
    }),
  );
  return rows
    .slice(2)
    .map((row, i) =>
      hullOf([...rows[i], ...rows[i + 1], ...row]).map(({ x, y }): Point => [
        x,
        y,
      ]),
    );
}

/** Of its rim: from here on along it, and over its middle line. */
const RIM_FROM = 20.5,
  RIM_DOWN = 0.12;
/** So little light counts as shade, and so much as the brightest. */
const SHADE = 0.02,
  BRIGHT = 0.93;

/** Lines of the wood along it: round from its open side, in degrees, and from
 *  where to where. In the hollow, over the middle of its floor. */
const GRAIN = {
    outside: [
      ...([[28, -3, 13] as const, [-34, 2, 17] as const] as const),
      ...([[78, 5, 25] as const, [-80, -2, 21] as const] as const),
      ...([[128, 0, 31] as const, [-124, 8, 35] as const] as const),
      ...([[168, -2, 24] as const, [-160, 22, 36] as const] as const),
    ],
    inside: [
      ...([[-0.42, 25.5, 35] as const, [0.05, 24, 32] as const] as const),
      ...([[0.5, 27, 36.5] as const] as const),
    ],
  } as const,
  /** It wanders a little, and breaks off where it goes out of sight. */
  WANDERS = 4;
function grainIn(
  see: (spot: Spot) => Seen,
  isOpen: boolean,
): SpoonShapes["grain"] {
  const [outside, inside]: Point[][][] = [[], []];
  const line = (
    lines: Point[][],
    from: number,
    to: number,
    at: (along: number) => { spot: Spot; look: Spot },
  ) => {
    let run: Point[] = [];
    for (let k = 0; k <= 40; k++) {
      const { spot, look } = at(from + ((to - from) * k) / 40),
        [x, y] = see(spot);
      if (see(look)[2] > 0.18) run.push([x, y]);
      else {
        if (run.length > 4) lines.push(run);
        run = [];
      }
    }
    if (run.length > 4) lines.push(run);
  };
  for (const [round, from, to] of GRAIN.outside)
    line(outside, from, to, (along) => {
      const { wide, under, over } = sliceAt(along),
        turn =
          ((round + WANDERS * Math.sin(along * 0.45 + round)) * Math.PI) / 180,
        [side, up] = [Math.sin(turn), Math.cos(turn)],
        high = up > 0 ? over : under;
      return {
        spot: [along, wide * side, high * up],
        look: [
          0,
          side / wide / Math.hypot(side / wide, up / high),
          up / high / Math.hypot(side / wide, up / high),
        ],
      };
    });
  if (isOpen)
    for (const [share, from, to] of GRAIN.inside)
      line(inside, from, to, (along) => {
        const { hollow, lip, deep } = sliceAt(along),
          off = share + 0.05 * Math.sin(along * 0.6 + share * 9);
        return {
          spot: [along, hollow * off, lip - deep * Math.sqrt(1 - off ** 2)],
          look: [0, 0, 1],
        };
      });
  return { outside, inside };
}

export function spoonShapes(view: SpoonView): SpoonShapes {
  const see = seenIn(view),
    isOpen = see([0, 0, 1])[2] > 0.01;
  return {
    outline: outlineIn(see, INK / 2),
    shade: where(OUTSIDE, see, (look) => SHADE - dot(look, LIGHT)),
    bright: where(OUTSIDE, see, (look) => dot(look, LIGHT) - BRIGHT),
    rim: where(OUTSIDE, see, (_, [along, , up]) =>
      Math.min((along - RIM_FROM) / 4, up - RIM_DOWN),
    ),
    ...(isOpen
      ? {
          hollow: {
            edge: LIP.map((spot): Point => {
              const [x, y] = see(spot);
              return [x, y];
            }),
            dark: where(HOLLOW, see, (look) => 0.3 - dot(look, LIGHT)),
            lit: where(HOLLOW, see, (look) => dot(look, LIGHT) - 0.86),
          },
        }
      : {}),
    grain: grainIn(see, isOpen),
  };
}
