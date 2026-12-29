/** Legs that are the same on more than one of the cast, facing left: hips and
 *  ankles in rig units from the feet's own middle. */
import { ANKLE_FLAT, type LegPose } from "../../../engine/legs";

/** One long stride: the far foot ahead in the air, the near one pushing off. */
export const LUNGING: readonly LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: -5.4, y: -8.8 }, foot: { x: -13, y: -4.6 } },
    ...{ toes: -1, sole: 0.4 },
  },
  {
    ...{ leg: "legR", hip: { x: 4.4, y: -8.4 }, foot: { x: 9.6, y: -3.4 } },
    ...{ toes: -1, sole: -0.5, near: true },
  },
];
/** Feet apart on the floor, planted. */
export const PLANTED: readonly LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: -5.4, y: -8.6 } },
    ...{ foot: { x: -9.4, y: ANKLE_FLAT }, toes: -1, sole: 0 },
  },
  {
    ...{ leg: "legR", hip: { x: 5.2, y: -8.6 } },
    ...{ foot: { x: 8, y: ANKLE_FLAT }, toes: -1, sole: 0 },
    ...{ near: true, down: true },
  },
];
/** The same legs, facing right. */
export const facingRight = (legs: readonly LegPose[]): LegPose[] =>
  legs.map((it) => ({
    ...it,
    hip: { ...it.hip, x: -it.hip.x },
    foot: { ...it.foot, x: -it.foot.x },
    toes: 1,
    sole: it.sole && -it.sole,
  }));
