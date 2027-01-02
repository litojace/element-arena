import { CHAMPION_OUTLINE } from "../../art-outline";
import { mark } from "../../art/marks";
import {
  dot,
  flat,
  line,
  ribbonSides,
  smooth,
  swelling,
  type Pt,
} from "../kit";
import { rail, type Spine } from "./materials";
import { stitched } from "./sleeve";
import type { Kit } from "./soft";

/**
 * A tentacle that grows out of the body it lies on, as every other champion's
 * raised arm does (raised-arm.ts): Shadopus's arms, one of them with each pose.
 */

/** How a tentacle grows out of the body it lies on. */
export interface Root {
  /** Where along it each of its two lines has its full width. */
  lines: { upper: number; lower: number };
  /** The upper one runs in over the torso's own corner, from here. */
  over?: readonly Pt[];
  /** Where along it its line of light begins. */
  lit: number;
  /** From where to where its skin comes out of the body's color. */
  fades: readonly [number, number, number, number];
  tone: string;
}
/** Where that is on the body, whatever its color. */
export type RootPlace = Omit<Root, "tone">;
/** How far along its `fades` its skin has closed: from there its color turns
 *  from the body's to its own. */
const CLOSED = 0.32;
/** Points on each run of a tentacle's outline between two of its spine's. */
const FINE = 8;
/** That outline (ribbon), point by point: down its one side, round the tip, and
 *  down the other from its root too. */
function outlineOf(spine: Spine) {
  const ring = ribbonSides(spine),
    last = spine.length - 1,
    at = (i: number) => ring[(i + ring.length) % ring.length];
  const run = (i: number) =>
    Array.from({ length: FINE }, (_, n): Pt => {
      const u = n / FINE,
        // At the root it runs straight on into the body.
        [a, b, c, d] = [
          at(i ? i - 1 : i),
          at(i),
          at(i + 1),
          at(i === ring.length - 2 ? i + 1 : i + 2),
        ];
      // smooth's own curve, read at u.
      const on = (v: 0 | 1) =>
        0.5 *
        (2 * b[v] +
          (c[v] - a[v]) * u +
          (2 * a[v] - 5 * b[v] + 4 * c[v] - d[v]) * u ** 2 +
          (3 * b[v] - a[v] - 3 * c[v] + d[v]) * u ** 3);
      return [on(0), on(1)];
    });
  const runs = (first: number, count: number) =>
    Array.from({ length: count }, (_, i) => run(first + i)).flat();
  return {
    sides: [
      runs(0, last),
      [...runs(last + 1, last).slice(1), ring[ring.length - 1]].reverse(),
    ] as const,
    tip: [ring[last], run(last)[FINE / 2], ring[last + 1]],
  };
}
/** Every third of them, counted from the tip, as far apart as a shoulder's own
 *  points: where close ones follow far ones, the curve through them buckles. */
const spaced = (points: readonly Pt[]) =>
  points.filter((_, i) => (points.length - i) % 3 === 0);
/** Where along it an armhole lies round it. */
const ARMHOLE = 0.1;
/** One that comes out of a garment with no sleeve: whole up to the armhole, as on
 *  every other champion (raised-arm.ts). `dress`: its shading and suckers. */
export function outOfArmhole(
  k: Kit,
  spine: Spine,
  coat: string,
  dress: string,
  cloth: string,
) {
  const {
      sides: [near, far],
      tip,
    } = outlineOf(spine),
    from = Math.round(ARMHOLE * (near.length - 1)),
    [[x, y]] = spine,
    [a, b] = [near[from], far[from]],
    /** Round toward the body. */
    seam = `M${b.join(" ")}Q${x} ${y} ${a.join(" ")}`,
    edge = smooth(
      [
        ...spaced(near.slice(from)),
        ...tip,
        ...spaced(far.slice(from)).reverse(),
      ],
      false,
    );
  return (
    k.form(`${edge}L${seam.slice(1)}Z`, coat, dress, { outline: edge }) +
    stitched(cloth, seam)
  );
}
/** One that lies over the torso: no line between its two, as on every other
 *  champion's shoulder (raised-arm.ts). */
export function grownTentacle(
  k: Kit,
  {
    name,
    spine,
    side,
    suckers,
    color,
    ink,
  }: {
    name: string;
    spine: Spine;
    /** The side its suckers are on. */
    side: 1 | -1;
    /** Their drawing. */
    suckers: string;
    color: string;
    ink: string;
  },
  { lines, over = [], lit, fades, tone }: Root,
) {
  const { sides, tip } = outlineOf(spine),
    [x, y, r] = spine[spine.length - 1];
  /** The side whose line comes over the torso's corner. */
  const upper = side === 1 ? 0 : 1,
    lower = (1 - upper) as 0 | 1,
    starts = (at: number) => Math.round(at * (sides[0].length - 1)),
    from = { [upper]: starts(lines.upper), [lower]: starts(lines.lower) },
    edge = smooth(
      [
        ...over,
        ...spaced(sides[upper].slice(from[upper])),
        ...(upper ? [...tip].reverse() : tip),
        ...spaced(sides[lower].slice(from[lower])).reverse(),
      ],
      false,
    ),
    /** Back along each side to its root, where its skin has not begun. */
    toRoot = (i: 0 | 1) => sides[i].slice(0, from[i]).reverse(),
    closes = [...toRoot(lower), ...(over.length ? [] : toRoot(upper).reverse())]
      .map((at) => `L${at.map((v) => +v.toFixed(2)).join(" ")}`)
      .join("");
  /** Each line that starts on the body runs on into it, and out. */
  const swells = ([0, 1] as const)
    .filter((i) => i === lower || !over.length)
    .map((i) => {
      const step = Math.min(2, Math.floor(from[i] / 3));
      return [-4, 0, step, step * 2, step * 3].map(
        (n) => sides[i][from[i] - n],
      );
    });
  const on = (v: number) =>
    [
      fades[0] + (fades[2] - fades[0]) * v,
      fades[1] + (fades[3] - fades[1]) * v,
    ] as const;
  const root = k.linear(`${name}Root`, fades, [
      [0, tone, 0],
      [CLOSED, tone, 1],
      [1, color, 1],
    ]),
    late = k.linear(
      `${name}Late`,
      [...on(0.46), ...on(1)],
      [
        [0, ink, 0],
        [1, ink, 1],
      ],
    );
  const thick = spine[0][2];
  return (
    k.form(
      `${edge}${closes}Z`,
      root,
      line(rail(spine, side * 0.78), late, thick * 0.62, 0.34) +
        line(
          rail(spine, side * -0.42, [lit, 0.96]),
          "#ffffff",
          thick * 0.34,
          0.6,
        ) +
        suckers,
      { outline: edge },
    ) +
    swells
      .map((points) => flat(swelling(points, CHAMPION_OUTLINE), ink))
      .join("") +
    mark(dot(x, y, r, r, "none"), "tip")
  );
}
/** The same on the other side of the body. */
export const flipRoot = ({
  lines,
  over,
  lit,
  fades,
}: RootPlace): RootPlace => ({
  lines,
  lit,
  over: over?.map(([x, y]): Pt => [200 - x, y]),
  fades: [200 - fades[0], fades[1], 200 - fades[2], fades[3]],
});
