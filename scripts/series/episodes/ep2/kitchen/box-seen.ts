/** From where the camera sees the box: what its drawing has to be turned to. */
import type { BoxView } from "../../../props/box-view";
import { UNIT } from "../cast/box-unit";
import type { Lens, Place } from "./lens";
import { CM } from "./surfaces";

export interface BoxSeen {
  /** The wall of it that faces the camera: along the room, or down the bench. */
  faces: "front" | "door";
  /** So many degrees over the box the camera is; under it if less than 0. */
  over: number;
  /** So many degrees to its right, as the picture has it: it shows that side. */
  beside: number;
}
const degrees = (radians: number) => (radians * 180) / Math.PI;
/** `at` is the middle of the box. */
export function boxSeen({ eye, looks }: Lens, at: Place): BoxSeen {
  const wall = looks === "wall",
    ahead = wall ? eye.y - at.y : eye.x - at.x,
    right = wall ? eye.x - at.x : at.y - eye.y;
  return {
    faces: wall ? "front" : "door",
    over: degrees(Math.atan2(eye.up - at.up, Math.hypot(ahead, right))),
    beside: degrees(Math.atan2(right, ahead)),
  };
}
/** Finer than this, in degrees, nobody sees it turn. */
const STEP = 0.2;
const stepped = (degrees: number, step = STEP) =>
  Math.round(degrees / step) * step;
/** The same for its drawing. `turned`: so many degrees round from standing
 *  square to that lens, its right side coming in sight; `tilt` as there. */
export function boxViewAt(
  lens: Lens,
  middle: Place,
  turned: number,
  tilt = 0,
): BoxView {
  const { over, beside } = boxSeen(lens, middle),
    { eye, looks } = lens,
    ahead = looks === "wall" ? eye.y - middle.y : eye.x - middle.x;
  return {
    ...{ turn: stepped(turned + beside), tilt: stepped(tilt) },
    above: stepped(over),
    far: stepped((ahead * CM) / UNIT, 50),
  };
}
/** From how it stands in the room (0: its number to us across the bench; -90:
 *  to the door) to how it is turned for a lens. */
export const turnedFor = ({ looks }: Lens, stands: number) =>
  stands + (looks === "oven" ? 90 : 0);
