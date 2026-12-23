/**
 * Where the Mirror Garden's smaller pictures lie in the frame: shared by
 * the painters and the backdrops (as promenade-places.ts).
 */
import type { SceneBox } from "../backdrops/backdrop";

export const GARDEN_BOXES = {
  /** The rainbow on the hedge wall, and the beam that throws it. */
  rainbow: { x: 570, y: 210, w: 840, h: 450 },
  beam: { x: 420, y: 210, w: 2300, h: 450 },
  /** A stone lantern, close at a full-width panel's left edge. */
  lantern: { x: 640, y: 330, w: 330, h: 570 },
  /** Who floats in the pond: their shade and rings, and the water over their edge. */
  floatRings: { x: 1420, y: 425, w: 760, h: 400 },
  floatLap: { x: 1610, y: 696, w: 440, h: 80 },
  /** Under whoever flies over the water. */
  hoverShade: { x: 0, y: 0, w: 320, h: 130 },
  /** What a popped Echo leaves on the water. */
  echoRing: { x: 0, y: 0, w: 300, h: 112 },
  /** Lily pads along the foot of the pond. */
  lilies: { x: 380, y: 700, w: 2840, h: 200 },
} as const satisfies Record<string, SceneBox>;
