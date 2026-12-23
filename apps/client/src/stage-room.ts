import type { LobbyPad, PreviewCanvas } from "./shop-preview-layout";

/**
 * The room a Lobby stage's canvas makes for a scene, only while it plays.
 *
 * A wide entrance or victory (Skyfall, Nova) needs two to three times the
 * canvas a standing fighter does. The Lobby gave the canvas that room for as
 * long as the piece was worn, and to pay for it drew everything coarser: a
 * fighter wearing Nova stood at 0.63 canvas pixels a screen pixel on a 13"
 * iPad (22 Dec 2026). So the canvas is the fighter's own size at rest, and
 * grows in the very frame a scene starts, until its last ink is gone.
 *
 * Nobody may see it grow. So it keeps its sharpness (the same canvas pixels
 * a CSS pixel), and it grows by whole pixels on each side with the camera
 * moved as far, which leaves every pixel of the fighter where it was. And
 * it covers only what the screen shows: a scene two to three screens large
 * costs one screen (docs/network-performance.md, section 34).
 */

/** Room past the canvas at rest, on each side: whole CSS px. Less than none
 *  where the canvas at rest already reaches past the screen. */
export interface StageRoom {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
export const NO_ROOM: StageRoom = { left: 0, right: 0, top: 0, bottom: 0 };
const SIDES = ["left", "right", "top", "bottom"] as const;

/** Whole canvas pixels at every common density, 1.25 and 1.5 included. */
const STEP = 4;
/** The screen's edge is met in steps this large, so a stage that slides a
 *  little under a scene doesn't resize its canvas in every frame. */
const EDGE_STEP = 64;
const up = (value: number, step: number) =>
  Math.ceil(value / step - 1e-6) * step;

/**
 * The room a scene needs: what it reaches (`scene`) past what the canvas
 * holds at rest (`rest`), both in the framing's pixels, `unit` CSS px each;
 * no more than the screen shows past the canvas at rest (`shown`, CSS px).
 * None at all for a scene the canvas at rest holds.
 */
export function roomFor(
  scene: LobbyPad,
  rest: LobbyPad,
  unit: number,
  shown: StageRoom,
): StageRoom {
  if (scene.x <= rest.x && scene.top <= rest.top && scene.bottom <= rest.bottom)
    return NO_ROOM;
  const side = (reach: number, held: number, visible: number) =>
    Math.min(
      up(Math.max(0, reach - held) * unit, STEP),
      up(visible, EDGE_STEP),
    );
  return {
    left: side(scene.x, rest.x, shown.left),
    right: side(scene.x, rest.x, shown.right),
    top: side(scene.top, rest.top, shown.top),
    bottom: side(scene.bottom, rest.bottom, shown.bottom),
  };
}
/** The room now, or more on the sides that ask for it: a scene's room never
 *  shrinks while it plays. */
export function widerRoom(a: StageRoom, b: StageRoom): StageRoom {
  if (sameRoom(a, NO_ROOM)) return b;
  return {
    left: Math.max(a.left, b.left),
    right: Math.max(a.right, b.right),
    top: Math.max(a.top, b.top),
    bottom: Math.max(a.bottom, b.bottom),
  };
}
export const sameRoom = (a: StageRoom, b: StageRoom) =>
  SIDES.every((side) => a[side] === b[side]);

/** How far the screen shows past the canvas at rest, on each side. `box` is
 *  the canvas as it stands now, with `room`. */
export function shownPast(
  box: { left: number; right: number; top: number; bottom: number },
  room: StageRoom,
  screen: { width: number; height: number },
): StageRoom {
  return {
    left: box.left + room.left,
    right: screen.width - (box.right - room.right),
    top: box.top + room.top,
    bottom: screen.height - (box.bottom - room.bottom),
  };
}

/** A canvas with room, and where its camera looks. */
export interface RoomyCanvas {
  width: number;
  height: number;
  /** Canvas pixels the picture at rest lies in from the left and the top. */
  left: number;
  top: number;
  /** How far the camera's centre moves (the framing's pixels). */
  shiftX: number;
  shiftY: number;
}
/** The canvas at rest (`across` CSS px wide) grown by `room`. */
export function withRoom(
  rest: PreviewCanvas,
  across: number,
  room: StageRoom,
): RoomyCanvas {
  const density = across > 0 ? rest.width / across : 1,
    px = (css: number) => Math.round(css * density),
    left = px(room.left),
    right = px(room.right),
    top = px(room.top),
    bottom = px(room.bottom);
  return {
    width: rest.width + left + right,
    height: rest.height + top + bottom,
    left,
    top,
    shiftX: (right - left) / 2 / rest.resolution,
    shiftY: (bottom - top) / 2 / rest.resolution,
  };
}

/** The canvas's box grows by the same room (lobby.css reads these). */
export function showRoom(canvas: HTMLElement, room: StageRoom) {
  for (const side of SIDES)
    canvas.style.setProperty(`--room-${side}`, `${room[side]}px`);
}
