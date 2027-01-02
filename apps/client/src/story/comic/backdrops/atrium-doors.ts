/**
 * Close before the Sun Atrium's bronze doors, in the full Glare (chapter 5;
 * modeled in scripts/comic-blender, its light painted by
 * scenery/paint/atrium-doors.ts).
 */
import { DOORS_BOX } from "../scenery/atrium-doors-places";
import type { Backdrop, Floor } from "./backdrop";

const FLOOR: Floor = {
  eye: 44,
  wall: 28.5,
  things: [
    { what: "the left pot", from: 990, to: 1095, foot: 20.7 },
    { what: "the left column", from: 1303, to: 1490, foot: 23 },
    { what: "the steps", from: 1490, to: 2110, foot: 24.5 },
    { what: "the right column", from: 2110, to: 2297, foot: 23 },
    { what: "the right pot", from: 2500, to: 2610, foot: 20.7 },
  ],
};

export const ATRIUM_DOORS_BACKDROPS = {
  "atrium-doors": {
    layers: {
      mid: [
        { picture: "atrium-doors" },
        {
          picture: "atrium-doors-shine",
          box: DOORS_BOX.shine,
          motion: "breathe",
        },
      ],
    },
    ground: "painted",
    floor: FLOOR,
  },
} satisfies Record<string, Backdrop>;
