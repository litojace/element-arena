/**
 * Where the night map's Spire and its three moving lights lie in the frame
 * (backdrops/map.ts places them): each its own small picture, so the scene
 * decodes one full frame, not five. paint/map-night.ts paints the way back and
 * the Vale's light; the Spire and the light in its windows share one box and
 * are modeled (scripts/comic-blender/map_spire/pictures.py, BOX).
 */
import type { SceneBox } from "../backdrops/backdrop";

export const MAP_LIGHTS = {
  spire: { x: 1640, y: 250, w: 320, h: 370 },
  wayBack: { x: 1325, y: 590, w: 1005, h: 100 },
  vale: { x: 992, y: 480, w: 505, h: 400 },
} satisfies Record<string, SceneBox>;
