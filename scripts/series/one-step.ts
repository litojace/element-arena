/** Two feet down so few frames apart are one step: the toes, then the heel. */
import { FPS } from "./engine/scene";

const ONE_STEP_FRAMES = 3;
/** Is a foot down at `at` a step of its own after the one at `last`? In whole
 *  frames: in seconds, three of them are now a hair more than 0.1, now less. */
export const isNewStep = (at: number, last: number | undefined) =>
  last === undefined || Math.round((at - last) * FPS) > ONE_STEP_FRAMES;
