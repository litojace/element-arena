/** From where the camera sees the box: what its drawing has to be turned to. */
import type { Lens, Place } from "./lens";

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
