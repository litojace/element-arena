/** How the cast moves whatever the scene: breath, blinks, steps, seats. */
import type { CharacterId } from "@arena/shared";
import type { MoveStage } from "../../../apps/client/src/animation/champion-moves";
import { seatPose } from "../../../apps/client/src/animation/champion-sits";
import type { Gait } from "./gait";
import type { SceneScript } from "./scene";
import type { SpokenMouth } from "./lip-sync";
import { mouthAt } from "./speech";
import type { Mouth } from "./talking-heads";
import { beats, bump } from "./time";

/** Everyone breathes, each at their own pace, and never quite stands still. */
export const alive = (
  s: MoveStage,
  t: number,
  pace: Parameters<typeof beats>[1],
  deep: number,
) => {
  const at = beats(t, pace),
    breath = Math.sin(at);
  s.p.body.y += breath * 0.5 * deep;
  s.p.head.y += breath * 0.9 * deep;
  s.p.head.rotation += Math.sin(at * 0.43 + 1) * 0.03 * deep;
  s.squash(1 - breath * 0.006 * deep, 1 + breath * 0.008 * deep);
};
/** Eyes shut for a moment at each of `at`. */
export const blinks = (t: number, at: readonly number[], slow = 0.16) =>
  Math.max(0, ...at.map((b) => bump(t, b, b + slow)));

/** The mouth a speaker's lines give it at a moment, if any. */
export type Speaks = (
  t: number,
  id: CharacterId,
) => Mouth | SpokenMouth | undefined;
/** How hard they are speaking, 0 to 1, for the body to follow: it swells and
 *  settles over a few frames where the mouth snaps. */
export const effort = (speaks: Speaks, t: number, id: CharacterId) => {
  const around = [-0.1, -0.07, -0.035, 0, 0.035, 0.07, 0.1];
  return around.filter((d) => speaks(t + d, id)).length / around.length;
};

/** The mouths a scene's lines and cries give its speakers. */
export const speaking =
  (script: Pick<SceneScript, "lines" | "screams">): Speaks =>
  (t, id) =>
    mouthAt(t, id, script.lines) ?? mouthAt(t, id, script.screams);

/** On its way: up and down with its steps. (Its legs: the way's own,
 *  engine/gait.ts; its arms: `strides` in arm-poses.ts.) */
export const onItsWay = (s: MoveStage, { rise }: Gait) => s.move(0, -rise);
/** How much further down a body goes for its bottom to be on the ground its
 *  feet stood on (GROUND in engine/legs.ts), in rig units: the game's rests on
 *  its turned legs. */
const SEAT_DROPS = 3.75;
/** Sits on the ground, `k` of the way down. (Its place says that it `sits`
 *  too, for its legs: engine/legs.ts.) */
export function seated(s: MoveStage, id: CharacterId, k = 1) {
  seatPose(id, s, k);
  s.move(0, SEAT_DROPS * k);
}
/** Asleep where it sits: eyes shut, its head sunk, breath slow and deep;
 *  `deep` goes from 1 to 0 as its head comes up. */
export function asleep(
  s: MoveStage,
  id: CharacterId,
  t: number,
  pace = 1.1,
  deep = 1,
) {
  seated(s, id);
  const breath = Math.sin(t * pace);
  s.shut(1);
  s.p.head.y += (3.2 + breath * 1.1) * deep;
  s.p.head.rotation += (0.12 * s.side + breath * 0.015) * deep;
  s.p.ears.rotation += 0.1 * deep;
  s.squash(1 - breath * 0.014, 1 + breath * 0.018);
}
