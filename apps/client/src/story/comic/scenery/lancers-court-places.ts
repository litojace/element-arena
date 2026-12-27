/**
 * Where the Lancer's Court's smaller pictures lie in the frame: shared by
 * the painters, which draw to these boxes, and what places them (its
 * backdrop, chapter 5's comic).
 */
import type { SceneBox } from "../backdrops/backdrop";

export const COURT_BOXES = {
  /** The crossed lanes of the prism lances on the floor, middle on the frame's. */
  lanes: { x: 500, y: 596, w: 2600, h: 304 },
  /** The marble rim at the eye's own feet. */
  rim: { x: 0, y: 842, w: 3600, h: 58 },
} as const satisfies Record<string, SceneBox>;

/** A short column to perch on, a thing of its own; `top`: its top's height in the picture. */
export const COURT_COLUMN = { w: 230, h: 262, top: 28 } as const;
