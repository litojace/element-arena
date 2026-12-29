/**
 * Where the night map's three moving lights lie in the frame (paint/
 * map-night.ts paints them, backdrops/map.ts places them): each its own
 * small picture, so the scene decodes one full frame, not four.
 */
import type { SceneBox } from "../backdrops/backdrop";

export const MAP_LIGHTS = {
  spire: { x: 1700, y: 290, w: 200, h: 320 },
  wayBack: { x: 1260, y: 550, w: 1220, h: 120 },
  vale: { x: 915, y: 405, w: 505, h: 400 },
} satisfies Record<string, SceneBox>;
