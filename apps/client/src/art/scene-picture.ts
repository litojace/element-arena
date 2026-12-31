import type { OwnScene } from "../skins/own-scene";
import { DRAWN_ENTRANCES } from "../skins/collection-fx";
import { SIGNATURE_VICTORIES } from "../skins/signature";
import { canvasGraphics } from "../skins/fx-canvas";
import type { CosmeticTier } from "../../../../packages/shared/src/cosmetic-tier";
import { paintedPart } from "./painted-part";
import { tileScale } from "./tile-fill";

/**
 * An Entrance's or a Victory's scene as a small picture (a tile in the Shop
 * and the Wardrobe): one still moment that shows what it is, in the middle of
 * the picture and as large as its tier takes (tile-fill.ts). A scene's `reach`
 * is the room its whole life takes, so one moment in it is lost in a corner.
 */
type Graphics = ReturnType<typeof canvasGraphics>;

export interface ScenePicture {
  /** One for each picture there is, so it is measured once. */
  key: string;
  /** The room the whole scene takes: its picture is somewhere in it. */
  reach: { w: number; h: number; feet: number };
  /** Up to this alpha (0 to 255) what it paints isn't its outline. */
  faint: number;
  draw: (under: Graphics, front: Graphics) => void;
}

/** A picture has no floor for a scene to light: a pool of light under a
 *  thing in the air would count as part of it, and make it small. */
const NO_FLOOR = 0;

/** A skin's own scene (skins/own-scene.ts). */
export const ownScenePicture = ({
  id,
  reach,
  draw,
  picture,
  still,
}: OwnScene): ScenePicture => ({
  key: id,
  reach,
  faint: 0,
  draw: (under, front) => draw(under, front, picture ?? still, NO_FLOOR, false),
});

/** A piece's light on the floor and its glow stay in its picture, but don't
 *  make the thing itself smaller. */
const GLOW = 90;

/** An Entrance or a Victory a fighter wears; undefined for an id of neither. */
export function piecePicture(id: string): ScenePicture | undefined {
  const scene = DRAWN_ENTRANCES[id] ?? SIGNATURE_VICTORIES[id];
  return (
    scene && {
      key: id,
      reach: scene.reach,
      faint: GLOW,
      draw: (under) => scene.draw(under, 0, 0, 1, scene.still),
    }
  );
}

/** Where a scene's picture is painted, round the fighter's feet, in effect
 *  units: its middle and its size. */
interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
}
const frames = new Map<string, Frame>();
/** Canvas pixels an effect unit, to find it: a pixel is under two units. */
const PROBE = 0.6;

function pictureFrame(picture: ScenePicture): Frame {
  let frame = frames.get(picture.key);
  if (!frame) frames.set(picture.key, (frame = measured(picture)));
  return frame;
}
function measured({ reach, faint, draw }: ScenePicture): Frame {
  const { w, h, feet } = reach,
    canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * PROBE);
  canvas.height = Math.ceil(h * PROBE);
  // Read back once: kept in memory, not on the GPU.
  const ctx = canvas.getContext("2d", { willReadFrequently: true }),
    whole = { x: 0, y: (0.5 - feet) * h, w, h };
  if (!ctx) return whole;
  ctx.setTransform(PROBE, 0, 0, PROBE, canvas.width / 2, h * feet * PROBE);
  const g = canvasGraphics(ctx);
  draw(g, g);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height),
    part = paintedPart(data, canvas.width, faint);
  return part
    ? {
        x: (part.x + part.w / 2 - canvas.width / 2) / PROBE,
        y: (part.y + part.h / 2) / PROBE - h * feet,
        w: part.w / PROBE,
        h: part.h / PROBE,
      }
    : whole;
}

/** Paint `picture` in the middle of two canvases of one size, one over the
 *  other, as large as its tier takes. */
export function paintScenePicture(
  picture: ScenePicture,
  tier: CosmeticTier,
  under: CanvasRenderingContext2D,
  front: CanvasRenderingContext2D,
) {
  const frame = pictureFrame(picture),
    { width, height } = under.canvas,
    scale = tileScale(tier, frame, under.canvas);
  for (const side of [under, front])
    side.setTransform(
      scale,
      0,
      0,
      scale,
      width / 2 - frame.x * scale,
      height / 2 - frame.y * scale,
    );
  picture.draw(canvasGraphics(under), canvasGraphics(front));
}
