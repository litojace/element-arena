// Fawnfare's steps as a room tells them ({ step, since }: First Tussle's,
// "Shh"'s first seconds), and the pose each gives at a moment: which move,
// how far into it, which face, and how much is left of the move before.
// Numbers in, numbers out: nothing is drawn here.
import type { Expression } from "./face";
import type { FawnMove } from "./poses";

/** How long a move eases in from the one before (s). */
export const EASE_IN = 0.14;

/** A step in a snapshot, and the room's time it began. */
export interface Told<Step extends string> {
  step: Step;
  since: number;
}
/** How a step looks. */
export interface StepLook {
  move: FawnMove;
  expression: Expression;
  /** The move is held at this moment of it (s), not played. */
  held?: number;
}
/** What the rig is asked for (fawnfare-rig.ts, FawnLook). */
export interface StepPose {
  move: FawnMove;
  t: number;
  expression: Expression;
  from?: { move: FawnMove; t: number; mix: number };
}

/**
 * The steps a screen has heard of, so it can draw the one that was on at
 * the moment it shows (other fighters are drawn a little in the past).
 */
export class StepLine<Step extends string = string> {
  private steps: Told<Step>[] = [];
  hear(told: Told<Step>) {
    const last = this.steps.at(-1);
    if (last && told.since < last.since) this.steps = [];
    else if (last?.step === told.step && last.since === told.since) return;
    this.steps.push(told);
    if (this.steps.length > 6) this.steps.shift();
  }
  /** The step on at `time` (the room's), and the one before it. */
  at(time: number) {
    let i = this.steps.length - 1;
    while (i > 0 && this.steps[i].since > time) i--;
    return { now: this.steps[i], before: this.steps[i - 1] };
  }
}

export const ramp = (v: number) => {
  const x = Math.max(0, Math.min(1, v));
  return x * x * (3 - 2 * x);
};

/** Its pose at `time` for the steps of `line`, each looking as `looks` says. */
export function stepPose<Step extends string>(
  line: StepLine<Step>,
  looks: Record<Step, StepLook>,
  time: number,
): StepPose {
  const { now, before } = line.at(time);
  const look = looks[now.step];
  const age = Math.max(0, time - now.since);
  const moment = (step: StepLook, t: number) => step.held ?? t;
  const was = before && looks[before.step];
  // The same move goes on from itself: nothing to ease.
  const eases = was && was.move !== look.move && age < EASE_IN;
  return {
    move: look.move,
    t: moment(look, age),
    expression: look.expression,
    ...(eases
      ? {
          from: {
            move: was.move,
            t: moment(was, time - before.since),
            mix: ramp(age / EASE_IN),
          },
        }
      : {}),
  };
}
