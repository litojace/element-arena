/**
 * Where the night map's three moving lights lie in the frame
 * (backdrops/map.ts places them): each its own small picture, so the scene
 * decodes one full frame, not four. scripts/world-map-paint/comic_night.py cuts
 * them to the same boxes (VALE, CRYSTAL, WAY).
 */
import type { SceneBox } from "../backdrops/backdrop";

export const MAP_LIGHTS = {
  spire: { x: 1700, y: 300, w: 200, h: 200 },
  wayBack: { x: 1470, y: 600, w: 560, h: 160 },
  vale: { x: 1265, y: 480, w: 450, h: 330 },
} satisfies Record<string, SceneBox>;
