/**
 * Where each side of the box is, as numbers: its corner, and the ways its
 * picture runs across it and down it. What is flat in box-wood.ts and box.ts
 * is laid on these (box-in-view.ts).
 */
import { BOX } from "./box-size";
import type { Point } from "../engine/perspective";
import {
  FRONT,
  seenBox,
  type BoxView,
  type SeenBox,
  type Spot3,
} from "./box-view";

export type SideName =
  | "front"
  | "back"
  | "left"
  | "right"
  | "foot"
  | "longRim"
  | "shortRim"
  | "top"
  | "under";
export interface Panel {
  /** Whose picture lies on it. */
  side: SideName;
  /** Its picture's upper left corner. */
  corner: Spot3;
  across: Spot3;
  down: Spot3;
  wide: number;
  high: number;
}

export const spotOn = (
  { corner, across, down }: Panel,
  left: number,
  low: number,
): Spot3 => [
  corner[0] + across[0] * left + down[0] * low,
  corner[1] + across[1] * left + down[1] * low,
  corner[2] + across[2] * left + down[2] * low,
];
/** The way it looks: outward. */
export const outOf = ({ across: a, down: d }: Panel): Spot3 => {
  const out = [
      a[1] * d[2] - a[2] * d[1],
      a[2] * d[0] - a[0] * d[2],
      a[0] * d[1] - a[1] * d[0],
    ] as const,
    long = Math.hypot(...out);
  return [out[0] / long, out[1] / long, out[2] / long];
};
export const corners = (panel: Panel): Spot3[] => {
  const { wide, high } = panel;
  return [
    spotOn(panel, 0, 0),
    spotOn(panel, wide, 0),
    spotOn(panel, wide, high),
    spotOn(panel, 0, high),
  ];
};
export const isSeen = (seen: SeenBox, panel: Panel) =>
  seen.faces(panel.corner, outOf(panel));

const RIGHT: Spot3 = [1, 0, 0],
  LEFT: Spot3 = [-1, 0, 0],
  DOWN: Spot3 = [0, -1, 0],
  AWAY: Spot3 = [0, 0, 1],
  NEARER: Spot3 = [0, 0, -1];
export type Block = Record<
  "front" | "back" | "left" | "right" | "top" | "under",
  Panel
>;
/** The sides of a block round the box's upright middle. */
const block = (
  half: number,
  deep: number,
  from: number,
  to: number,
  names: Record<keyof Block, SideName>,
): Block => {
  const high = to - from,
    long = { wide: half * 2, high, down: DOWN },
    short = { wide: deep * 2, high, down: DOWN },
    flat = { wide: half * 2, high: deep * 2, across: RIGHT };
  return {
    front: {
      ...long,
      side: names.front,
      corner: [-half, to, -deep],
      across: RIGHT,
    },
    back: { ...long, side: names.back, corner: [half, to, deep], across: LEFT },
    right: {
      ...short,
      side: names.right,
      corner: [half, to, -deep],
      across: AWAY,
    },
    left: {
      ...short,
      side: names.left,
      corner: [-half, to, deep],
      across: NEARER,
    },
    top: { ...flat, side: names.top, corner: [-half, to, deep], down: NEARER },
    under: {
      ...flat,
      side: names.under,
      corner: [-half, from, -deep],
      down: AWAY,
    },
  };
};
const { half, tall, lid, deep, over } = BOX;
export const BODY = block(half, deep / 2, 0, tall, {
  ...{ front: "front", back: "back", left: "left", right: "right" },
  // (Its top is open, under the lid: box-in-view.ts.)
  ...{ top: "top", under: "foot" },
});
type At = { x: number; y: number };
/** The four corners of the lid's top as it is seen, of a box whose foot is at
 *  `x`, `y`, in their order round it. */
export function lidsTop({ x, y }: At, view: Partial<BoxView> = {}): Point[] {
  const seen = seenBox({ ...FRONT, ...view });
  return corners(lidOf().top).map((spot) => {
    const [across, down] = seen.at(spot);
    return [x + across, y + down];
  });
}
/** One spot of that top as it is seen: so far across from its middle, to the
 *  right as its label is read, and toward that label, in the box's units. */
export function spotOnLid(
  { x, y }: At,
  view: Partial<BoxView>,
  [across, near]: Point,
): Point {
  return spotOnBox({ x, y }, view, [across, tall + lid, -near]);
}
/** Where any spot of it is, in its own units (box-view.ts). */
export function spotOnBox(
  { x, y }: At,
  view: Partial<BoxView>,
  spot: Spot3,
): Point {
  const [right, down] = seenBox({ ...FRONT, ...view }).at(spot);
  return [x + right, y + down];
}
/** How high the twine lies on the lid. */
const TWINE = 3.5;
/** That top's far edge, from left to right, the twine's ends with it: whoever
 *  stands behind the box reaches over it. */
export function farEdge(at: At, view: Partial<BoxView> = {}): Point[] {
  const top = lidsTop(at, view).sort((a, b) => a[0] - b[0]),
    [left, right] = [top[0], top[3]],
    rises = (right[1] - left[1]) / (right[0] - left[0]);
  return top
    .filter((it) => it[1] <= left[1] + rises * (it[0] - left[0]) + 1e-6)
    .map(([across, down]) => [across, down - TWINE]);
}
/** The lid, lifted by `up`. */
export const lidOf = (up = 0) =>
  block(half + over, deep / 2 + over, tall + up, tall + lid + up, {
    ...{ front: "longRim", back: "longRim" },
    ...{ left: "shortRim", right: "shortRim" },
    ...{ top: "top", under: "under" },
  });
