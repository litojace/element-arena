/** From how a figure is drawn before a camera to how it stands in the place
 *  itself, so that pictures of two cameras can be compared (jumps.ts). */
import type { Spot, Standing } from "./jumps";

export interface Camera {
  eye: Spot;
  /** At the back wall, or along to the oven (in episode 3, the elevator):
   *  then its right is the wall and its left is toward us. */
  looks: "wall" | "oven";
}
export type Facing = "down" | "left" | "up" | "right";
/** From the way to the camera, clockwise on the map, to each view's front. */
const TURN: Readonly<Record<Facing, number>> = {
  ...{ down: 0, left: 90, up: 180, right: -90 },
};
/** Drawn from one of four sides, a figure faces so many degrees on the map. */
export const facesOnMap = (
  { at, facing }: { at: Spot; facing: Facing },
  { eye }: Camera,
) => (Math.atan2(eye.y - at.y, eye.x - at.x) * 180) / Math.PI + TURN[facing];

/** `by` to the picture's right of `at`, and `up`. */
export const besideOnMap = (
  at: Spot,
  { looks }: Camera,
  { by, up }: { by: number; up: number },
): Spot => ({
  x: at.x + (looks === "wall" ? by : 0),
  y: at.y - (looks === "wall" ? 0 : by),
  up: at.up + up,
});
/** Its own right or left. `armL` is the picture's left from the front and from
 *  behind, and the far one from the side. */
export function pawOf(facing: Facing, arm: string) {
  const rights = { down: "armL", up: "armR", right: "armR", left: "armL" };
  return rights[facing] === arm ? "right" : "left";
}
interface Bent {
  arm: string;
  bones?: { upper: number; fore: number };
}
export const armsBent = (arms: readonly Bent[] = []): Standing["arms"] =>
  Object.fromEntries(
    arms.flatMap(({ arm, bones }) => (bones ? [[arm, bones]] : [])),
  );
/** (`gaze` is the way in the picture.) */
export const eyesTold = ({ gaze, mood }: { gaze?: string; mood?: string }) =>
  [mood, gaze && `looks ${gaze} in the picture`].filter(Boolean).join(", ");
