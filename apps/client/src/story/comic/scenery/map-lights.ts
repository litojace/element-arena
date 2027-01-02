/**
 * Where the night map's three moving lights lie in the frame (paint/
 * map-night.ts paints them, backdrops/map.ts places them): each its own
 * small picture, so the scene decodes one full frame, not four.
 */
import type { SceneBox } from "../backdrops/backdrop";

export const MAP_LIGHTS = {
  spire: { x: 1700, y: 260, w: 200, h: 320 },
  wayBack: { x: 1325, y: 590, w: 1005, h: 100 },
  vale: { x: 992, y: 480, w: 505, h: 400 },
} satisfies Record<string, SceneBox>;
