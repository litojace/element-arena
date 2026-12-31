/**
 * The square a skin's thumbnail is cut from (docs/website.md, "Skins with
 * their effects"). The skin strip shows a champion's looks side by side, so
 * the fighter is one size in all of them, whatever its loop's cut: a stage
 * zooms out for a wide victory, and that loop's picture is cut wider too.
 */
import {
  shopPreviewCamera,
  SHOP_PREVIEW,
  stageSideZoom,
} from "../../apps/client/src/shop-preview-layout";
import { sceneRoom } from "../../apps/client/src/skins/collection-fx";
import { cutOf, ownCut, squareOn, type Box, type Clip } from "./skin-clips";

/** The thumbnail's part of the champion's own cut: its top left corner and
 *  its side, as shares of that cut's side. */
const PART = { x: 0.17, y: 0.153, side: 0.66 };

/** The stage's box, and its canvas's, which stands wider than the stage shows
 *  (CSS px). */
export interface StageBoxes {
  stage: Box;
  canvas: Box;
}

/** The room the clip's own scene takes round the fighter (rig units, each
 *  SHOP_PREVIEW.scale of the canvas's). */
export function sceneOf(clip: Clip) {
  const onItsOwn = clip.section === "collections";
  return sceneRoom(
    clip.actions[0],
    { victory: onItsOwn ? clip.item : undefined },
    onItsOwn ? undefined : clip.item,
  );
}

/** Where the fighter stands in the clip's first action (CSS px), and how many
 *  px one of the canvas's units takes. `scene`: with the look's own scene,
 *  which the stage zooms out for. */
export function standing(
  { stage, canvas }: StageBoxes,
  clip: Clip,
  scene: boolean,
) {
  const px = canvas.width / SHOP_PREVIEW.width,
    x = canvas.x + SHOP_PREVIEW.x * px,
    sideRoom = Math.min(x - stage.x, stage.x + stage.width - x) / px,
    action = clip.actions[0],
    room = scene ? sceneOf(clip) : { half: 0, top: 0 },
    { zoom, centerY } = shopPreviewCamera(
      action,
      canvas.height / px,
      0,
      stageSideZoom(sideRoom, room.half),
      room.top,
    );
  return {
    x,
    y: canvas.y + canvas.height / 2 + (SHOP_PREVIEW.y - centerY) * px * zoom,
    unit: px * zoom,
  };
}

/** The thumbnail's square within the loop's picture, as shares of its side. */
export function thumbCut(boxes: StageBoxes, clip: Clip) {
  const picture = squareOn(boxes.stage, cutOf(clip)),
    own = squareOn(boxes.stage, ownCut(clip)),
    usual = standing(boxes, clip, false),
    now = standing(boxes, clip, true),
    by = now.unit / usual.unit,
    left = now.x + (own.x + PART.x * own.width - usual.x) * by,
    top = now.y + (own.y + PART.y * own.width - usual.y) * by;
  return {
    x: (left - picture.x) / picture.width,
    y: (top - picture.y) / picture.width,
    side: (PART.side * own.width * by) / picture.width,
  };
}
