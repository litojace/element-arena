/**
 * A lane by a meadow's dry stone wall in Stonewool Vale, on a bright morning
 * (scripts/comic-blender/sheep_gate): where the premiere begins and ends
 * (story/premiere/film.ts). Its sheep are of the cast (cast/sheep.ts).
 *
 * The cast stands on the lane, at 13 to 18; sheep on the grass behind it
 * too, up to 23.
 */
import type { Backdrop, Floor, ScenePiece } from "./backdrop";
import { LOW_LEFT } from "./ground-lights";

const FLOOR: Floor = { eye: 44, wall: 24 };

const SKY: ScenePiece[] = [{ picture: "sheep-gate-far" }];

export const SHEEP_GATE_BACKDROPS = {
  "sheep-gate": {
    layers: { far: SKY, mid: [{ picture: "sheep-gate-mid" }] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
  "sheep-gate-close": {
    layers: {
      far: [{ picture: "sheep-gate-far-soft" }],
      mid: [{ picture: "sheep-gate-mid-soft" }],
    },
    ground: "painted",
    shadows: LOW_LEFT,
  },
} satisfies Record<string, Backdrop>;
