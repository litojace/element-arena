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
  /** Prismell's gray rainbow, across the floor. */
  gray: { x: 505, y: 575, w: 2590, h: 255 },
} as const satisfies Record<string, SceneBox>;
