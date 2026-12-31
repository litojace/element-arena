/** How the spoon is held to the camera, and where that puts a place of it in
 *  the picture. */
import type { Spot } from "./spoon-form";

/** In degrees. All 0: upright, its bowl up and its open side to us. */
export interface SpoonView {
  /** Of the whole picture, clockwise: more is to the viewer's right. */
  turn?: number;
  /** About its own handle: its open side goes to the right of an upright one
   *  (90), then away from us (180: its back); below 0 to the left. */
  roll?: number;
  /** Its bowl comes toward us; below 0 it goes away. */
  tip?: number;
}
/** To the right in the picture, down in it, and toward us. */
export type Seen = readonly [x: number, y: number, near: number];
const DEG = Math.PI / 180;

/** Of a place of it, or of a way it looks. */
export function seenIn({ turn = 0, roll = 0, tip = 0 }: SpoonView) {
  const [st, ct, sr, cr, sp, cp] = [turn, roll, tip].flatMap((it) => [
    Math.sin(it * DEG),
    Math.cos(it * DEG),
  ]);
  return ([along, across, up]: Spot): Seen => {
    const right = across * cr + up * sr,
      toUs = up * cr - across * sr,
      high = along * cp - toUs * sp,
      near = along * sp + toUs * cp;
    return [right * ct + high * st, right * st - high * ct, near];
  };
}
/** At rest on two points, its open side up, seen by who looks so many degrees
 *  down on it; its bowl to the picture's right (1) or left (-1). */
export const LEANS = 3;
export const lyingView = (down: number, to: 1 | -1): SpoonView => ({
  turn: to * (90 - LEANS),
  roll: -to * (90 - down),
});
