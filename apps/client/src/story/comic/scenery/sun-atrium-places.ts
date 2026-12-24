/**
 * Where the Sun Atrium's smaller pictures lie in the frame: shared by the
 * painters and the backdrops (as promenade-places.ts).
 */
import type { SceneBox } from "../backdrops/backdrop";

export const ATRIUM_BOXES = {
  /**
   * The door's bronze edge, close on the left: past where a full-width
   * panel's side crops the frame (about x 710 on a desktop, 650 on a phone).
   */
  door: { x: 330, y: 0, w: 480, h: 900 },
  /** The sunburst window and the glow round it. */
  window: { x: 1300, y: 0, w: 1000, h: 720 },
} as const satisfies Record<string, SceneBox>;
