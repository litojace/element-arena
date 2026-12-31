/**
 * The Old Columns (chapter 1; painted by scenery/paint/columns.ts), and
 * after Pangrove's digging (scenery/paint/holes.ts).
 *
 * The cast stands at 14 to 17: before the columns, behind the two near holes
 * (at 11).
 */
import type { Backdrop, Floor, ScenePiece } from "./backdrop";
import { LOW_LEFT } from "./ground-lights";

/** Level ground, the colonnade's feet along it (columns.ts, the painter). */
const FLOOR: Floor = {
  eye: 44,
  wall: 26,
  things: [
    { what: "the tall column", from: 674, to: 802, foot: 18 },
    { what: "the small fallen drum", from: 830, to: 984, foot: 18.5 },
    { what: "the snapped column", from: 1064, to: 1168, foot: 20 },
    { what: "the fallen drum", from: 2165, to: 2371, foot: 19.5 },
    { what: "the far tall column", from: 2466, to: 2574, foot: 19 },
    { what: "the far snapped column", from: 2816, to: 2944, foot: 18 },
  ],
};

const FAR: ScenePiece[] = [
  { picture: "vale-far" },
  { picture: "vale-clouds", anchor: "top", motion: "drift" },
];

export const COLUMNS_BACKDROPS = {
  columns: {
    layers: { far: FAR, mid: [{ picture: "columns-mid" }] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  "columns-dug": {
    layers: {
      far: FAR,
      mid: [{ picture: "columns-mid" }, { picture: "columns-holes" }],
    },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
} satisfies Record<string, Backdrop>;
