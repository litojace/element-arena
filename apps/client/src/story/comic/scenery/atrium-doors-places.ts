/**
 * Where the light between the Atrium's doors lies in the frame: shared by
 * the painter and the backdrop (as promenade-places.ts).
 */
import type { SceneBox } from "../backdrops/backdrop";

export const DOORS_BOX = {
  shine: { x: 1340, y: 0, w: 920, h: 900 },
} as const satisfies Record<string, SceneBox>;
