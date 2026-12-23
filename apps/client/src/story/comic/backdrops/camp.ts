/**
 * The Gladiators' Camp and Echo Canyon's mouth (scenery/paint/camp.ts).
 *
 * The cast stands on the ring of sand, at 9 to 15.
 */
import type { Backdrop, Floor } from "./backdrop";
import { LOW_LEFT } from "./ground-lights";

/** Up to the rope fence; the tents stand beside the sand (camp.ts, mid). */
const FLOOR: Floor = {
  eye: 44,
  wall: 23.5,
  things: [
    { what: "the barrels", from: 555, to: 695, foot: 15 },
    { what: "the red tent", from: 695, to: 994, foot: 17 },
    { what: "the blue tent", from: 2657, to: 2990, foot: 18 },
    { what: "the sword rack", from: 2990, to: 3115, foot: 16 },
  ],
};

export const CAMP_BACKDROPS = {
  camp: {
    layers: {
      far: [
        { picture: "camp-far" },
        { picture: "vale-birds", anchor: "flock", motion: "glide" },
      ],
      mid: [{ picture: "camp-mid" }],
    },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
} satisfies Record<string, Backdrop>;
