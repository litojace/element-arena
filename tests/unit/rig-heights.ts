import type { CharacterId } from "@arena/shared";
import type {
  AnimationPose,
  AnimationState,
} from "../../apps/client/src/animation/controller";
import { framesOf, watchRigs } from "../../scripts/walk-clip/feet";
import { fakeRig } from "./fake-rig";

/** A stretch of what a champion does: how long, how it is posed, and a move
 *  it makes as the stretch begins. */
export interface Stretch {
  seconds: number;
  pose?: Partial<AnimationPose>;
  move?: AnimationState;
}
export const FPS = 60;
const STANDING: AnimationPose = {
  hp: 100,
  speed: 0,
  angle: Math.PI / 2,
  dash: false,
  jump: false,
};

/**
 * How high the battle's own rig draws the body of `id` in each frame as it
 * does `all` in place, rig units over the ground (a champion is about 75
 * tall). `from` is the clock it begins at, ms. The test mocks "phaser".
 */
export function heights(id: CharacterId, all: Stretch[], from = 5000) {
  watchRigs();
  const { rig } = fakeRig(id);
  let now = from;
  for (const { seconds, pose, move } of all) {
    if (move) rig.controller.trigger(move, now, 300);
    for (let f = 0; f < Math.round(seconds * FPS); f++)
      rig.render({ ...STANDING, ...pose }, 0, 0, (now += 1000 / FPS), 1, false);
  }
  return framesOf(rig).map((f) => -f.root);
}
/** How far that is from one frame to the next, either way. */
export const steps = (list: number[]) =>
  list.slice(1).map((height, i) => Math.abs(height - list[i]));
