/**
 * The arm's bones: one shoulder on each side of a torso, that never leaves it,
 * and an upper arm and a forearm that never change their length. A scene may
 * only turn the two bones; so no arm can grow out of a neck, or stretch.
 *
 * All of it in the body's own art units (champion-redesign/frame.ts), where the
 * game draws its arms (plush/arm-poses.ts).
 */
import type { Point } from "./arms";
import type { Armed } from "./resting";
import { mix } from "./time";

/** How long each bone is, and half as thick as the arm is all along. With its
 *  round paw an arm is at most 1.1 times the game's at rest (resting.ts). */
export const BONES: Record<
  Armed,
  { upper: number; fore: number; half: number }
> = {
  voltkit: { upper: 17, fore: 17, half: 7 },
  pyranda: { upper: 16.4, fore: 16.2, half: 7.2 },
  mossloth: { upper: 19, fore: 21, half: 8.2 },
  cindrake: { upper: 17.4, fore: 17.6, half: 7.2 },
  coilemur: { upper: 17.8, fore: 19.4, half: 6.9 },
};
/**
 * The shoulder's joint. From the front it is where the game's own arm comes out
 * from under the torso (UNDER_SHOULDER in plush/joints.ts): on the outer upper
 * edge, below the neck and the scarf, both at one height. From the side the
 * near one is in the middle of the body; the far one is on the far side of the
 * chest, where Voltkit's is in the game.
 */
export const SHOULDERS = {
  front: { x: 121, y: 124 },
  near: { x: 106, y: 124.5 },
  far: { x: 92, y: 126 },
} as const satisfies Record<string, Point>;

/**
 * How the two bones are turned, in degrees from straight down on that body:
 * from the front more is further out to its own side, and up; from the side
 * further ahead, and up.
 */
export interface Bones {
  upper: number;
  fore: number;
}
/** From the front a forearm turned in more than this lies before the body; the
 *  upper arm never does. (Less, and it is clear of the torso's edge.) */
const TURNED_IN = -12;
export const liesBefore = ({ fore }: Bones) => fore < TURNED_IN;

/** On the way from one to the other: the bones turn, nothing else changes. */
export const between = (a: Bones, b: Bones, k: number): Bones => ({
  upper: mix(a.upper, b.upper, k),
  fore: mix(a.fore, b.fore, k),
});
