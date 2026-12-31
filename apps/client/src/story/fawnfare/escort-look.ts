// What Fawnfare looks like while you look after it (docs/story/finale.md,
// section 7, "Fawnfare in Shh"): the first seconds, then beside you, calm
// and humming once you stand still, and scared for a moment when it is hit.
import type { StorySnapshot } from "../../../../../packages/shared/src/story/room-plan";
import type { EscortStep } from "../../../../../packages/shared/src/story/escort";
import type { ShyStep } from "../../../../../packages/shared/src/story/shy-start";
import { SHY_LOOKS } from "./shy-look";
import {
  stepPose,
  type StepLine,
  type StepLook,
  type StepPose,
  type Told,
} from "./step-line";
import { struck } from "./struck";

/** Everything it does as an escort: one line of steps, so each eases into the next. */
export type CareStep = ShyStep | EscortStep;

/** How long its face stays scared after a hit (s). */
export const SCARED_SECONDS = 0.6;

const LOOKS: Record<CareStep, StepLook> = {
  ...SHY_LOOKS,
  stand: SHY_LOOKS.heel,
  follow: SHY_LOOKS.follow,
  calm: { move: "hum", expression: "humming" },
};

/** The step a snapshot tells: the first seconds', until its own walk begins. */
export function careStep(
  story: StorySnapshot | undefined,
): Told<CareStep> | undefined {
  const { shy, escort } = story ?? {};
  if (!shy) return escort;
  const itsOwn =
    escort && shy.step === "heel" && escort.since > shy.since
      ? escort
      : undefined;
  return itsOwn ?? shy;
}

/** Its look at `time` (the room's, s), `hits`: how long ago each recent hit was (s). */
export function careLook(
  line: StepLine<CareStep>,
  time: number,
  hits: readonly number[] = [],
): StepPose {
  const pose = stepPose(line, LOOKS, time);
  return struck(hits, SCARED_SECONDS)
    ? { ...pose, expression: "scared" }
    : pose;
}
