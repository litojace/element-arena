/** A body that leans, and the head on it, in degrees whichever way it faces. */
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";

/** Its body leans back by so many degrees, whichever way it faces; ahead if
 *  below 0. */
export const leansBack = (s: MoveStage, degrees: number) =>
  s.spin((-s.side * degrees * Math.PI) / 180);
/** Its head bows by so many degrees more than its body. */
export const bows = (s: MoveStage, degrees: number) => {
  s.p.head.rotation += (s.side * degrees * Math.PI) / 180;
};
/** From the front, its head tilts by so many degrees, clockwise. */
export const tilts = (s: MoveStage, degrees: number) => {
  s.p.head.rotation += (degrees * Math.PI) / 180;
};
/** From the side they lie back by so much, in radians. */
export const earsBack = (s: MoveStage, by: number) => {
  s.p.ears.rotation += s.side * -by;
};
