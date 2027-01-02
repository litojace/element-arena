// What Fawnfare looks like at each step of First Tussle (docs/story/
// finale.md, "T5"; the steps are the server's, shared story/first-tussle.ts):
// its move and face, and how much of its coat has turned.
import {
  FIRST_TUSSLE,
  type TussleStep,
} from "../../../../../packages/shared/src/story/first-tussle";
import {
  ramp,
  stepPose,
  type StepLine,
  type StepLook,
  type StepPose,
} from "./step-line";
import { struck } from "./struck";

/** How long its coat takes to turn when the note sounds (s). */
export const COAT_SECONDS = 1;
/** How long it giggles when you hit it (s). */
export const GIGGLE_SECONDS = 0.9;

const contact = FIRST_TUSSLE.headbutt.contact;
const LOOKS: Record<TussleStep, StepLook> = {
  hello: { move: "stand", expression: "curious" },
  trot: { move: "walk", expression: "determined" },
  wobble: { move: "stand", expression: "blink" },
  headbutt: { move: "headbutt", expression: "determined" },
  miss: { move: "rest", expression: "curious" },
  dizzy: { move: "rest", expression: "happy" },
  bonk: { move: "headbutt", expression: "curious", held: contact },
  note: { move: "headbutt", expression: "happy", held: contact },
};

/** Its look at `time` (the room's, s), `hits`: how long ago each of yours was (s). */
export function tussleLook(
  line: StepLine<TussleStep>,
  time: number,
  hits: readonly number[] = [],
): StepPose & { coat: number } {
  const { now } = line.at(time);
  const pose = stepPose(line, LOOKS, time);
  const giggles = now.step === "trot" && struck(hits, GIGGLE_SECONDS);
  return {
    ...pose,
    ...(giggles ? { expression: "happy" as const } : {}),
    coat: now.step === "note" ? ramp((time - now.since) / COAT_SECONDS) : 0,
  };
}
