import type { SceneBox, StageBox } from "./held-box";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { SHOP_PREVIEW } from "../shop-preview-layout";

/**
 * The camera of the Shop's and the Wardrobe's stage (and of the popup after a
 * purchase). A fighter at rest stands where it always did. While an entrance
 * or a victory plays, the camera frames the fighter with all of its scene: the
 * box round both (skins/scene-box.ts), in the middle of the stage's free room,
 * as large as that room lets it be (owner, 1 Jan 2027: the fighter stood on
 * the bottom edge, under an empty sky). One framing for the whole scene.
 */

/** What a camera looks at, in the framing's units, and how closely. */
export interface StageCamera {
  zoom: number;
  centerX: number;
  centerY: number;
}
/** A stage as it is laid out now, in the framing's units (SHOP_PREVIEW.width
 *  across its canvas), from its canvas's top left corner. */
export interface StageView {
  /** A framing unit's size on the screen (px). */
  unit: number;
  /** The canvas's height. */
  height: number;
  /** The band at the canvas's top a fighter at rest keeps clear of. */
  band: number;
  /** What nothing else covers, and the stage doesn't cut. */
  free: { left: number; right: number; top: number; bottom: number };
}

type StageShape = Omit<StageView, "unit">;

/** How long a stage takes from one framing to another (ms). */
export const STAGE_MOVE_MS = 200;
/** A stage this tall shows a fighter at rest at its full size. */
const FULL_HEIGHT = 320;
/** Air between a scene and the free room's edge, a share of its short side:
 *  ink on the edge reads as cut. */
const AIR = 0.04;
/** The air a scene keeps at the least where what it holds stands in the middle
 *  and a moment of it goes further to one side. */
const LEAST_AIR = 0.015;

/** The camera on a fighter at rest: standing in the canvas below the band. */
export function restCamera(height: number, band = 0): StageCamera {
  const zoom = Math.min(1, Math.max(1, height - band) / FULL_HEIGHT);
  return {
    zoom,
    centerX: SHOP_PREVIEW.x,
    centerY: SHOP_PREVIEW.cameraY - band / (2 * zoom),
  };
}

/** How closely the camera may look at `box`: by the free room's width, and by
 *  its height. Never closer than at a fighter at rest: a small scene doesn't
 *  blow its fighter up. */
function sceneZooms({ free, height, band }: StageShape, box: StageBox) {
  const wide = free.right - free.left,
    tall = free.bottom - free.top,
    air = 2 * AIR * Math.min(wide, tall),
    { scale } = SHOP_PREVIEW;
  return {
    across: (wide - air) / ((box.left + box.right) * scale),
    down: Math.min(
      restCamera(height, band).zoom,
      (tall - air) / ((box.up + box.down) * scale),
    ),
  };
}
/** The middle of what a scene holds from `-before` to `after`, moved as far as
 *  the whole scene needs to stay in a `room` this long (rig units). */
function middle(
  held: readonly [before: number, after: number],
  whole: readonly [before: number, after: number],
  room: number,
) {
  const of = ([before, after]: typeof held) => (after - before) / 2,
    slack = Math.max(0, (room - whole[0] - whole[1]) / 2);
  return Math.min(of(whole) + slack, Math.max(of(whole) - slack, of(held)));
}
/** The camera on a scene: what it holds in the middle of the free room, and
 *  all of it inside. */
function sceneCamera(view: StageShape, box: SceneBox): StageCamera {
  const { across, down } = sceneZooms(view, box),
    zoom = Math.min(across, down),
    { free, height } = view,
    { held } = box,
    { x, y, scale, width } = SHOP_PREVIEW,
    wide = free.right - free.left,
    tall = free.bottom - free.top,
    air = 2 * LEAST_AIR * Math.min(wide, tall),
    room = (length: number) => (length - air) / (zoom * scale),
    middleX = middle(
      [held.left, held.right],
      [box.left, box.right],
      room(wide),
    ),
    middleY = middle([held.up, held.down], [box.up, box.down], room(tall));
  return {
    zoom,
    centerX:
      x + middleX * scale - ((free.left + free.right) / 2 - width / 2) / zoom,
    centerY:
      y + middleY * scale - ((free.top + free.bottom) / 2 - height / 2) / zoom,
  };
}
/** The Shop's camera for `scene`, or for a fighter at rest. */
export const stageCamera = (view: StageShape, scene?: SceneBox): StageCamera =>
  scene ? sceneCamera(view, scene) : restCamera(view.height, view.band);

/** The camera `t` ms on its way from one framing to another: the fighter goes
 *  straight from its place in the one to its place in the other. */
export function cameraBetween(
  from: StageCamera,
  to: StageCamera,
  t: number,
): StageCamera {
  const share = Math.min(1, Math.max(0, t / STAGE_MOVE_MS)),
    eased = share * share * (3 - 2 * share),
    mix = (a: number, b: number) => a + (b - a) * eased,
    { x, y } = SHOP_PREVIEW,
    zoom = mix(from.zoom, to.zoom);
  return {
    zoom,
    centerX:
      x -
      mix((x - from.centerX) * from.zoom, (x - to.centerX) * to.zoom) / zoom,
    centerY:
      y -
      mix((y - from.centerY) * from.zoom, (y - to.centerY) * to.zoom) / zoom,
  };
}

/** Whether the stage `host` is too narrow for `scene`: its width alone would
 *  show the fighter at under three quarters of its size at rest. */
export function widerThanStage(host: Element, scene: StageBox) {
  const view = stageView(host);
  return (
    !!view &&
    sceneZooms(view, scene).across <
      0.75 * restCamera(view.height, view.band).zoom
  );
}

/** The stage's bands (px) its controls stand in, named by its stylesheet
 *  (fitting-room.css): what a scene keeps clear of. */
export const STAGE_BANDS = {
  rest: "--fit-drop",
  top: "--fit-clear-top",
  right: "--fit-clear-right",
  bottom: "--fit-info-h",
} as const;
/** How much of a stage its controls take at each side (px): `rest` is the top
 *  band a fighter at rest keeps clear of, the others a scene's. */
export type StageBands = Record<keyof typeof STAGE_BANDS, number>;
function stageBands(host: Element): StageBands {
  const style =
    typeof getComputedStyle === "function" ? getComputedStyle(host) : undefined;
  const px = (name: string) =>
    parseFloat(style?.getPropertyValue(name) ?? "") || 0;
  return {
    rest: px(STAGE_BANDS.rest),
    top: px(STAGE_BANDS.top),
    right: px(STAGE_BANDS.right),
    bottom: px(STAGE_BANDS.bottom),
  };
}
/** The stage `host` as it is laid out now. On a phone its canvas is wider than
 *  the stage it stands in, which hides the rest. Read on resize, never in a
 *  frame loop. */
export function stageView(host: Element): StageView | undefined {
  const box = host.getBoundingClientRect();
  if (box.width <= 0 || box.height <= 0) return undefined;
  const stage = host.closest(".fit-stage")?.getBoundingClientRect() ?? box;
  return viewWithin(box, stage, stageBands(host));
}
type ScreenBox = Pick<
  DOMRect,
  "left" | "right" | "top" | "bottom" | "width" | "height"
>;
/** The view of a canvas at `box` in a stage at `stage` (px on the screen). */
export function viewWithin(
  box: ScreenBox,
  stage: ScreenBox,
  bands: StageBands,
): StageView {
  const unit = box.width / SHOP_PREVIEW.width;
  return {
    unit,
    height: Math.max(1, Math.round(box.height / unit)),
    band: bands.rest / unit,
    free: {
      left: (Math.max(box.left, stage.left) - box.left) / unit,
      right: (Math.min(box.right, stage.right - bands.right) - box.left) / unit,
      top: (Math.max(box.top, stage.top + bands.top) - box.top) / unit,
      bottom:
        (Math.min(box.bottom, stage.bottom - bands.bottom) - box.top) / unit,
    },
  };
}

/** Where the fighter's feet stand on the screen, and a rig unit's size there
 *  (px). */
export interface StagePlace {
  x: number;
  y: number;
  unit: number;
}
/** Where the camera puts the fighter for `scene` (at rest without one), on its
 *  stage as it is now. */
export function stagePlace(
  host: Element,
  scene?: SceneBox,
): StagePlace | undefined {
  const view = stageView(host);
  if (!view) return undefined;
  const box = host.getBoundingClientRect(),
    { width, x, y, scale } = SHOP_PREVIEW,
    { zoom, centerX, centerY } = stageCamera(view, scene),
    feet = y + WORLD_ART.fighterFeet * scale;
  return {
    x: box.left + (width / 2 + (x - centerX) * zoom) * view.unit,
    y: box.top + (view.height / 2 + (feet - centerY) * zoom) * view.unit,
    unit: scale * zoom * view.unit,
  };
}

/** What a camera sees of the still art, which the rig draws half as large,
 *  anchored at (100, 130) in its own units. */
export function cameraViewBox(
  { zoom, centerX, centerY }: StageCamera,
  height: number = SHOP_PREVIEW.height,
) {
  const { width, x, y, scale } = SHOP_PREVIEW,
    artScale = scale * 0.5 * zoom,
    screenX = width / 2 + (x - centerX) * zoom,
    screenY = height / 2 + (y - centerY) * zoom;
  return [
    100 - screenX / artScale,
    130 - screenY / artScale,
    width / artScale,
    height / artScale,
  ].join(" ");
}
/** A fighter at rest in the framing's own size, for a stage's markup: the
 *  stage is framed on its real size once it is laid out. */
export const REST_VIEW_BOX = cameraViewBox(restCamera(SHOP_PREVIEW.height));
