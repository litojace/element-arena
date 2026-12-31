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
  /** The eye from its middle, in cm: how far, or to its right, up and how far
   *  (a camera that looks level past it, as the films' lenses do). Nothing: so
   *  far off that nothing gets smaller. */
  eye?: number | Spot;
}
const eyeOf = ({ eye }: View): Partial<Spot> =>
  typeof eye === "number" ? [0, 0, eye] : (eye ?? []);
/** Shares of places in the picture as shares of the places themselves: with an
 *  eye near by, halfway across a picture is not halfway along the thing. */
export function trueShares(view: View) {
  const far = eyeOf(view)[2];
  return (shares: readonly number[], nears: readonly number[]) => {
    if (!far) return shares;
    const own = shares.map((share, i) => share / (far - nears[i])),
      whole = own.reduce((a, b) => a + b, 0);
    return own.map((v) => v / whole);
  };
}
/** To the right in the picture, down in it, and toward us. */
export function seenIn(view: View) {
  const { turn = 0, roll = 0, tip = 0 } = view;
  const own = turned({ y: roll, x: tip }),
    way = (turn * Math.PI) / 180,
    [s, c] = [Math.sin(way), Math.cos(way)];
  const [right, up, far] = eyeOf(view);
  return (spot: Spot): Spot => {
    let [x, y] = own(spot);
    const near = own(spot)[2];
    if (far) {
      if (near >= far)
        throw new Error(
          `${near.toFixed()} cm toward an eye that is ${far} off`,
        );
      const big = far / (far - near);
      [x, y] = [right! + (x - right!) * big, up! + (y - up!) * big];
    }
    return [x * c + y * s, x * s - y * c, near];
  };
}
