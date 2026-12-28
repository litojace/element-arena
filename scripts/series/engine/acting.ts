/** How the cast moves whatever the scene: breath, blinks, steps, seats. */
import type { CharacterId } from "@arena/shared";
import type { MoveStage } from "../../../apps/client/src/animation/champion-moves";
import { seatPose } from "../../../apps/client/src/animation/champion-sits";
import type { SceneScript } from "./scene";
import { mouthAt } from "./speech";
import type { Mouth } from "./talking-heads";
import { bump } from "./time";

/** Everyone breathes, each at their own pace, and never quite stands still. */
export const alive = (s: MoveStage, t: number, pace: number, deep: number) => {
  const breath = Math.sin(t * pace);
  s.p.body.y += breath * 0.5 * deep;
  s.p.head.y += breath * 0.9 * deep;
  s.p.head.rotation += Math.sin(t * pace * 0.43 + 1) * 0.03 * deep;
  s.squash(1 - breath * 0.006 * deep, 1 + breath * 0.008 * deep);
};
/** Eyes shut for a moment at each of `at`. */
export const blinks = (t: number, at: readonly number[], slow = 0.16) =>
  Math.max(0, ...at.map((b) => bump(t, b, b + slow)));

/** The mouth a speaker's lines give it at a moment, if any. */
export type Speaks = (t: number, id: CharacterId) => Mouth | undefined;
/** How hard they are speaking, 0 to 1, for the body to follow: it swells and
 *  settles over a few frames where the mouth snaps. */
export const effort = (speaks: Speaks, t: number, id: CharacterId) => {
  const around = [-0.1, -0.07, -0.035, 0, 0.035, 0.07, 0.1];
  return around.filter((d) => speaks(t + d, id)).length / around.length;
};

/** The mouths a scene's lines and cries give its speakers. */
export const speaking =
  (script: SceneScript): Speaks =>
  (t, id) =>
    mouthAt(t, id, script.lines) ?? mouthAt(t, id, script.screams);

/** One step after another: `steps` a second, `wide` as the legs swing. */
export function stride(s: MoveStage, t: number, steps: number, wide = 0.5) {
  const swing = Math.sin(t * Math.PI * steps);
  s.p.legL.rotation = -swing * wide;
  s.p.legR.rotation = swing * wide;
  s.p.armL.rotation += swing * wide * 0.9;
  s.p.armR.rotation -= swing * wide * 0.9;
  s.move(0, -Math.abs(Math.cos(t * Math.PI * steps)) * wide * 5);
}
/** How much further down a body goes for its seat to be on the ground, seen
 *  from the side, in rig units: the game's stands on its turned legs. */
const SEAT_DROPS = 4.2;
/** Sits on the ground, `k` of the way down. (From the side its place says
 *  that it `sits` too, for its legs: engine/legs.ts.) */
export function seated(s: MoveStage, id: CharacterId, k = 1) {
  seatPose(id, s, k);
  if (s.facing === "left" || s.facing === "right") s.move(0, SEAT_DROPS * k);
}
/** Asleep where it sits: eyes shut, its head sunk, breath slow and deep. */
export function asleep(s: MoveStage, id: CharacterId, t: number, pace = 1.1) {
  seated(s, id);
  const breath = Math.sin(t * pace);
  s.shut(1);
  s.p.head.y += 3.2 + breath * 1.1;
  s.p.head.rotation += 0.12 * s.side + breath * 0.015;
  s.p.ears.rotation += 0.1;
  s.squash(1 - breath * 0.014, 1 + breath * 0.018);
}
