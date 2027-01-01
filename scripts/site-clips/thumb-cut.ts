/**
 * The square a skin's thumbnail is cut from (docs/website.md, "Skins with
 * their effects"). The skin strip shows a champion's looks side by side, so
 * the fighter is one size in all of them, however far the stage's camera
 * zoomed out for a look's scene.
 */
import type { CharacterId } from "../../packages/shared/src/types";
import { SHOP_PREVIEW } from "../../apps/client/src/shop-preview-layout";
import {
  stageCamera,
  viewWithin,
  type StageBands,
} from "../../apps/client/src/shop-stage/camera";
import type { SkinLook } from "../../apps/client/src/creature-design";
import { sceneBox } from "../../apps/client/src/skins/scene-box";
import { squareOn, type Box, type Clip } from "./skin-clips";

/** The thumbnail's square round the fighter's middle (rig units): its side,
 *  and how far over the middle its top is. */
const THUMB = { side: 98, up: 83 };
/** Champions who need a larger one: Cindrake's crest flame and Astrabun's
 *  ears stand a head above them. */
const TALL: Partial<Record<string, typeof THUMB>> = {
  cindrake: { side: 106, up: 97 },
  astrabun: { side: 113, up: 102 },
};

/** The stage's box, its canvas's, which stands wider than the stage shows,
 *  and what its controls take (CSS px). */
export interface StageBoxes {
  stage: Box;
  canvas: Box;
  bands: StageBands;
}

/** What the stage's controls take while a loop is recorded: they are hidden,
 *  and all of the stage outside the loop's square counts as theirs, so the
 *  camera frames every scene whole inside the picture (CSS px). */
export function pictureBands(stage: Box): Pick<StageBands, "top" | "bottom"> {
  const { y, height } = squareOn(stage);
  return {
    top: y - stage.y,
    bottom: stage.y + stage.height - (y + height),
  };
}

const edges = ({ x, y, width, height }: Box) => ({
  left: x,
  right: x + width,
  top: y,
  bottom: y + height,
  width,
  height,
});

/** All the stage shows while the clip's `action` plays (rig units). */
export function sceneOf(clip: Clip, action = clip.actions[0]) {
  const worn = clip.section === "collections" ? clip.item : undefined,
    skin = worn ? undefined : clip.item;
  return sceneBox(
    action,
    clip.champion as CharacterId,
    { [action]: worn },
    skin ? ({ skin } as SkinLook) : undefined,
  )!;
}

/** Where the fighter's middle is while `action` plays (CSS px), and how many
 *  px a rig unit takes. */
export function standing(
  { stage, canvas, bands }: StageBoxes,
  clip: Clip,
  action = clip.actions[0],
) {
  const view = viewWithin(edges(canvas), edges(stage), bands),
    { zoom, centerX, centerY } = stageCamera(view, sceneOf(clip, action)),
    { x, y, width, scale } = SHOP_PREVIEW;
  return {
    x: canvas.x + (width / 2 + (x - centerX) * zoom) * view.unit,
    y: canvas.y + (view.height / 2 + (y - centerY) * zoom) * view.unit,
    unit: scale * zoom * view.unit,
  };
}

/** The thumbnail's square within the loop's picture, as shares of its side. */
export function thumbCut(boxes: StageBoxes, clip: Clip) {
  const picture = squareOn(boxes.stage),
    { x, y, unit } = standing(boxes, clip),
    { side, up } = TALL[clip.champion] ?? THUMB;
  return {
    x: (x - (side / 2) * unit - picture.x) / picture.width,
    y: (y - up * unit - picture.y) / picture.width,
    side: (side * unit) / picture.width,
  };
}
