import type { LobbyPad } from "../shop-preview-layout";

/**
 * Where a worn scene's own canvas lies on a Lobby stage (scene-canvas.ts):
 * the fighter's canvas grown by room on each side, as far as the scene
 * reaches and no further than the screen shows. A scene two to three screens
 * large then costs one screen.
 */

/** Room past the fighter's canvas, on each side: whole CSS px. Less than
 *  none where that canvas already reaches past the screen. */
export interface StageRoom {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
interface Size {
  width: number;
  height: number;
}

/** The screen's edge is met in steps this large, so a stage that slides a
 *  little under a scene doesn't resize its canvas in every frame. */
const EDGE_STEP = 64;
/** And this far past it (CSS px) while the Lobby's camera moves the stage. A
 *  canvas is measured before the stage moves on for the same frame: as the
 *  camera stepped back, the room it gave so far came down into the screen for
 *  a frame and cut what is up there. */
const CAMERA_SPARE = 32;

/**
 * The room a scene needs: what it reaches (`scene`) past what the fighter's
 * canvas holds (`held`), both in the framing's pixels, `unit` CSS px each;
 * no more than the screen shows past that canvas (`shown`, CSS px), and a
 * little while the `camera` moves.
 */
export function roomFor(
  scene: LobbyPad,
  held: LobbyPad,
  unit: number,
  shown: StageRoom,
  camera = false,
): StageRoom {
  const spare = camera ? CAMERA_SPARE : 0;
  const side = (reach: number, has: number, visible: number) =>
    Math.min(
      Math.ceil(Math.max(0, reach - has) * unit),
      Math.ceil((visible + spare) / EDGE_STEP) * EDGE_STEP,
    );
  return {
    left: side(scene.x, held.x, shown.left),
    right: side(scene.x, held.x, shown.right),
    top: side(scene.top, held.top, shown.top),
    bottom: side(scene.bottom, held.bottom, shown.bottom),
  };
}
/**
 * How far the screen shows past the fighter's canvas, on each side, in the
 * stage's own CSS px. `seen` is the canvas on the screen, where a row making
 * room for a friend scales its stages for a moment; `across` its laid-out
 * width.
 */
export function shownPast(
  seen: {
    left: number;
    right: number;
    top: number;
    bottom: number;
    width: number;
  },
  across: number,
  screen: Size,
): StageRoom {
  const scale = seen.width > 0 && across > 0 ? seen.width / across : 1;
  return {
    left: seen.left / scale,
    right: (screen.width - seen.right) / scale,
    top: seen.top / scale,
    bottom: (screen.height - seen.bottom) / scale,
  };
}
/** The larger of two rooms on each side: a scene's never shrinks under it. */
export function widerRoom(a: StageRoom | undefined, b: StageRoom): StageRoom {
  if (!a) return b;
  return {
    left: Math.max(a.left, b.left),
    right: Math.max(a.right, b.right),
    top: Math.max(a.top, b.top),
    bottom: Math.max(a.bottom, b.bottom),
  };
}

/** A scene's canvas and what its camera sees. */
export interface SceneView extends Size {
  zoom: number;
  centerX: number;
  centerY: number;
  /** The fighter's canvas in it (canvas px). */
  held: { x: number; y: number } & Size;
}
/**
 * The canvas for a scene with this room around the fighter's (`box`, CSS
 * px), at `density` canvas pixels a CSS px. The fighter's canvas shows
 * `framing`'s middle in its own middle, `unit` CSS px a framing pixel; the
 * scene's shows the same world in the same place.
 */
export function sceneView(
  box: Size,
  framing: { x: number; cameraY: number },
  unit: number,
  density: number,
  room: StageRoom,
): SceneView {
  const px = (css: number) => Math.round(css * density);
  return {
    width: Math.max(1, px(box.width + room.left + room.right)),
    height: Math.max(1, px(box.height + room.top + room.bottom)),
    zoom: unit * density,
    centerX: framing.x + (room.right - room.left) / 2 / unit,
    centerY: framing.cameraY + (room.bottom - room.top) / 2 / unit,
    held: {
      x: room.left * density,
      y: room.top * density,
      width: box.width * density,
      height: box.height * density,
    },
  };
}
