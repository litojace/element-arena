/**
 * Where the Sun Atrium's smaller pictures lie in the frame: shared by the
 * painters and the backdrops (as promenade-places.ts).
 */
import type { SceneBox } from "../backdrops/backdrop";

export const ATRIUM_BOXES = {
  /** The door's bronze edge, close on the left. */
  door: { x: 330, y: 0, w: 330, h: 900 },
} as const satisfies Record<string, SceneBox>;
