// What is in front of what, from far to near, written down for each view. A
// view's own list never changes in motion. The three other facings are the
// mirrors: their left is their right.
import type { Side } from "./shape";

export type Layer =
  | "hind"
  | "castle"
  | "pearl"
  | "cloth"
  | "body"
  | "head"
  | "mouth"
  | `${"leg" | "arm" | "tower"}${Side}`;
const ON_ITS_BACK: Layer[] = ["castle", "towerL", "towerR", "pearl", "cloth"];
export const ORDER: Layer[][] = [
  // Front: the castle behind it, the arms before all.
  [
    "hind",
    ...ON_ITS_BACK,
    "legL",
    "legR",
    "body",
    "head",
    "mouth",
    "armL",
    "armR",
  ],
  // Three-quarter front: its left arm and leg are beyond the body.
  [
    "armL",
    "legL",
    "hind",
    ...ON_ITS_BACK,
    "body",
    "head",
    "mouth",
    "legR",
    "armR",
  ],
  // Side: the castle's skirt lies over the body and the near hip.
  [
    "armL",
    "legL",
    "hind",
    "body",
    "head",
    "mouth",
    "legR",
    ...ON_ITS_BACK,
    "armR",
  ],
  // Three-quarter back and back: the castle is nearest; what is ahead of it
  // comes out beyond its edge.
  ["armL", "legL", "armR", "legR", "body", "head", "hind", ...ON_ITS_BACK],
  ["armL", "armR", "legL", "legR", "body", "head", "hind", ...ON_ITS_BACK],
];
/** Arms that reach away from us: claw first, shoulder last. */
const AWAY: Record<Side, boolean>[] = [
  { L: false, R: false },
  { L: true, R: false },
  { L: true, R: false },
  { L: true, R: true },
  { L: true, R: true },
];
const OTHER: Record<Side, Side> = { L: "R", R: "L" };
/** A facing's list, with the sides as they really are. */
export const orderOf = (view: number, mirrored: boolean): Layer[] =>
  mirrored
    ? ORDER[view].map(
        (layer) =>
          layer.replace(
            /(?<=^(leg|arm|tower))[LR]$/,
            (s) => OTHER[s as Side],
          ) as Layer,
      )
    : ORDER[view];
export const reachesAway = (view: number, mirrored: boolean, side: Side) =>
  AWAY[view][mirrored ? OTHER[side] : side];
