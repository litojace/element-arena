/**
 * Where the Dojo's smaller picture lies in the frame: shared by its painter
 * and its backdrop (as promenade-places.ts).
 */
import type { SceneBox } from "../backdrops/backdrop";

/** Where the Atrium's dome stands over the roofs. */
export const DOME_X = 2650;

export const DOJO_BOXES = {
  /** What the Atrium pours up over the roofs, round its dome. */
  glow: { x: DOME_X - 800, y: 0, w: 1540, h: 640 },
} as const satisfies Record<string, SceneBox>;
