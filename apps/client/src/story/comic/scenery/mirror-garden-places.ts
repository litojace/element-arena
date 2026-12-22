/**
 * Where the Mirror Garden's smaller pictures lie in the frame: shared by
 * the painters and the backdrops (as promenade-places.ts).
 */
import type { SceneBox } from "../backdrops/backdrop";

export const GARDEN_BOXES = {
  /** The rainbow on the hedge wall, and the beam that throws it. */
  rainbow: { x: 420, y: 210, w: 1000, h: 450 },
  beam: { x: 420, y: 210, w: 2300, h: 450 },
  /** A stone lantern, close at a full-width panel's left edge. */
  lantern: { x: 640, y: 330, w: 330, h: 570 },
  /** The water round whoever floats in the pond: its line is 74 down. */
  float: { x: 1500, y: 586, w: 600, h: 190 },
  /** Lily pads along the foot of the pond. */
  lilies: { x: 380, y: 700, w: 2840, h: 200 },
} as const satisfies Record<string, SceneBox>;
