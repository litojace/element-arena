// What is in front of what, from far to near, written down for each view. A
// view's own list never changes in motion. The three other facings are the
// mirrors: their left is their right.
import type { Side } from "./shape";

export type Layer =
  | "domeFar"
  | "domeNear"
  | "froth"
  | "castle"
  | "stuck"
  | "pearl"
  | "cloth"
  | "body"
  | "head"
  | "mouth"
  | `${"leg" | "hind" | "arm" | "tower"}${Side}`;
// The bubble it dives in lies round all of the castle, its near light last.
const ON_ITS_BACK: Layer[] = [
  "domeFar",
  "castle",
  "stuck",
  "towerL",
  "towerR",
  "pearl",
  "cloth",
  "domeNear",
];
// Its legs are painted without what its shell and its castle hide of them
// (pieces.ts), so they come after both, the nearer pair last. The
// front pair is beyond the towers from behind, the far pair beyond the eyes.
export const ORDER: Layer[][] = [
  // Front: the castle behind it, the arms before all.
  [
    ...ON_ITS_BACK,
    "body",
    "head",
    "mouth",
    "froth",
    "hindL",
    "hindR",
    "legL",
    "legR",
    "armL",
    "armR",
  ],
  // Three-quarter front: its left arm and legs are beyond the body.
  [
    "armL",
    ...ON_ITS_BACK,
    "hindL",
    "legL",
    "body",
    "head",
    "mouth",
    "froth",
    "hindR",
    "legR",
    "armR",
  ],
  // Side: the castle's skirt lies over the body.
  [
    "armL",
    "body",
    "head",
    "mouth",
    "froth",
    ...ON_ITS_BACK,
    "hindL",
    "legL",
    "legR",
    "hindR",
    "armR",
  ],
  // Three-quarter back and back: the castle is nearest; what is ahead of it
  // comes out beyond its edge.
  [
    "armL",
    "armR",
    "legL",
    "legR",
    "body",
    "head",
    ...ON_ITS_BACK,
    "hindL",
    "hindR",
  ],
  [
    "armL",
    "armR",
    "legL",
    "legR",
    "body",
    "head",
    ...ON_ITS_BACK,
    "hindL",
    "hindR",
  ],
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
            /(?<=^(leg|hind|arm|tower))[LR]$/,
            (s) => OTHER[s as Side],
          ) as Layer,
      )
    : ORDER[view];
export const reachesAway = (view: number, mirrored: boolean, side: Side) =>
  AWAY[view][mirrored ? OTHER[side] : side];
