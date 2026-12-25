import type { OwnScene, OwnSceneId } from "../skins/own-scene";
import { canvasGraphics } from "../skins/fx-canvas";
import { paintedPart } from "./painted-part";

/**
 * A skin's own scene as a small picture (a tile in the Wardrobe): one still
 * moment that shows what it is, as large as the picture holds. Its `reach` is
 * the room its whole life takes, so one moment in it is lost in a corner.
 */
type Graphics = ReturnType<typeof canvasGraphics>;

/** A picture has no floor for a scene to light: a pool of light under a
 *  thing in the air would count as part of it, and make it small. */
const NO_FLOOR = 0;

export const drawScenePicture = (
  { draw, picture, still }: OwnScene,
  under: Graphics,
  front: Graphics,
) => draw(under, front, picture ?? still, NO_FLOOR, false);

/** Where a scene's picture is painted, round the fighter's feet, in effect
 *  units: its middle and its size. */
interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
}
const frames = new Map<OwnSceneId, Frame>();
/** Canvas pixels an effect unit, to find it: a pixel is under two units. */
const PROBE = 0.6;

export function sceneFrame(scene: OwnScene): Frame {
  let frame = frames.get(scene.id);
  if (!frame) frames.set(scene.id, (frame = measured(scene)));
  return frame;
}
function measured(scene: OwnScene): Frame {
  const { w, h, feet } = scene.reach,
    canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * PROBE);
  canvas.height = Math.ceil(h * PROBE);
  // Read back once: kept in memory, not on the GPU.
  const ctx = canvas.getContext("2d", { willReadFrequently: true }),
    whole = { x: 0, y: (0.5 - feet) * h, w, h };
  if (!ctx) return whole;
  ctx.setTransform(PROBE, 0, 0, PROBE, canvas.width / 2, h * feet * PROBE);
  const g = canvasGraphics(ctx);
  drawScenePicture(scene, g, g);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height),
    part = paintedPart(data, canvas.width);
  return part
    ? {
        x: (part.x + part.w / 2 - canvas.width / 2) / PROBE,
        y: (part.y + part.h / 2) / PROBE - h * feet,
        w: part.w / PROBE,
        h: part.h / PROBE,
      }
    : whole;
}
