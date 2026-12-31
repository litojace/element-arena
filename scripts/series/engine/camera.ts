/** The camera: where it looks and how close, eased from mark to mark. */
import { clamp, ease, mix, wander } from "./time";
import { beginPicture } from "./wet-floor";

export const FRAME = { width: 1080, height: 1920 } as const;
export interface View {
  /** The middle of the picture, in the set's units. */
  x: number;
  y: number;
  /** Pixels a unit. */
  zoom: number;
}
/** From `at` to `until` the camera moves to `view`, then rests there. */
export interface CameraMark {
  at: number;
  until: number;
  view: View;
  /** At one speed all the way: the camera runs along with somebody. */
  steady?: boolean;
  /** And comes to rest there: from that speed down to none. */
  stops?: boolean;
}
/** The picture cuts to `view`. */
export const cut = (at: number, view: View): CameraMark => ({
  at,
  until: at,
  view,
});

/** A held camera still breathes by a pixel or two. */
const DRIFT_PX = 3;
/** By how much at `t`, in the set's units at that zoom. */
const driftAt = (t: number, zoom: number) => ({
  x: (wander(t, 1) * DRIFT_PX) / zoom,
  y: (wander(t, 2) * DRIFT_PX) / zoom,
});

/** How much of the way to that mark is behind it, 0 to 1. */
function shareGone(t: number, { at, until, steady, stops }: CameraMark) {
  if (until <= at) return 1;
  if (!steady) return ease(t, at, until);
  const k = clamp((t - at) / (until - at));
  return stops ? k * (2 - k) : k;
}
export function cameraAt(t: number, marks: readonly CameraMark[]): View {
  let view = marks[0].view;
  for (const mark of marks) {
    if (t < mark.at) break;
    const k = shareGone(t, mark);
    view = {
      x: mix(view.x, mark.view.x, k),
      y: mix(view.y, mark.view.y, k),
      // Even to the eye: each step closer by the same share.
      zoom: view.zoom * (mark.view.zoom / view.zoom) ** k,
    };
  }
  const drift = driftAt(t, view.zoom);
  return { x: view.x + drift.x, y: view.y + drift.y, zoom: view.zoom };
}
/** Where a scene's camera begins that goes on, on a clock of its own, in the
 *  very picture `marks` have come to at `t`: not even a pixel aside. */
export function goingOnFrom(t: number, marks: readonly CameraMark[]): View {
  const { x, y, zoom } = cameraAt(t, marks),
    drift = driftAt(0, zoom);
  return { x: x - drift.x, y: y - drift.y, zoom };
}
/** Is that spot, in the frame's own pixels, in the picture? */
export const isInPicture = ({ x, y }: { x: number; y: number }) =>
  x > 0 && y > 0 && x < FRAME.width && y < FRAME.height;

/** A picture begins: draw in the set's units from here on. */
export function lookThrough(c: CanvasRenderingContext2D, v: View) {
  beginPicture(c);
  c.setTransform(v.zoom, 0, 0, v.zoom, FRAME.width / 2, FRAME.height / 2);
  c.translate(-v.x, -v.y);
}
