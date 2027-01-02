/**
 * The Plaza in the dead of night (chapter 5's last pages; modeled,
 * scripts/comic-blender/plaza_square), and its fountain by moonlight.
 */
import type { PictureProp } from "../comic-types";
import type { Backdrop } from "./backdrop";
import { fountain } from "./plaza-fountain";

export const PLAZA_NIGHT_BACKDROPS = {
  "plaza-night": {
    layers: {
      far: [{ picture: "plaza-night-sky" }],
      mid: [{ picture: "plaza-night-square" }],
    },
    ground: "painted",
    floor: {
      eye: 44,
      wall: 17,
      things: [{ what: "the fountain", from: 1435, to: 2165, foot: 8.7 }],
    },
    light: "moon",
  },
} satisfies Record<string, Backdrop>;

/** The fountain as it plays (plaza-fountain.ts), its stone in the moonlight. */
export const fountainByNight = (
  water: Parameters<typeof fountain>[0],
): PictureProp[] =>
  fountain(water).map((prop) =>
    prop.picture === "fountain-tiers"
      ? { ...prop, picture: "plaza-night-tiers" }
      : prop,
  );
