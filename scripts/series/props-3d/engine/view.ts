/** How a thing is held to the camera. */
import { turned, type Spot } from "./mesh";

/** In degrees. All 0: upright, its front to us. */
export interface View {
  /** Of the whole picture, clockwise. */
  turn?: number;
  /** About its own upright: its front goes to the picture's right, then away
   *  from us (180: its back); below 0 to the left. */
  roll?: number;
  /** Its top comes toward us (a camera that looks down on it); below 0 away. */
  tip?: number;
  /** How far the eye is from its middle, in cm. Nothing: so far that nothing
   *  gets smaller. */
  eye?: number;
}
/** To the right in the picture, down in it, and toward us. */
export function seenIn({ turn = 0, roll = 0, tip = 0, eye }: View) {
  const own = turned({ y: roll, x: tip }),
    way = (turn * Math.PI) / 180,
    [s, c] = [Math.sin(way), Math.cos(way)];
  return (spot: Spot): Spot => {
    const [x, y, near] = own(spot),
      big = eye ? eye / (eye - near) : 1;
    return [(x * c + y * s) * big, (x * s - y * c) * big, near];
  };
}
