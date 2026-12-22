// What Fawnfare looks like at each step of First Tussle (docs/story/
// finale.md, "T5"; the steps are the server's, shared story/first-tussle.ts):
// which move, how far into it, which face and which coat. Numbers in,
// numbers out: nothing is drawn or remembered here but the steps' own line.
import {
  FIRST_TUSSLE,
  type TussleSnapshot,
  type TussleStep,
} from "../../../../../packages/shared/src/story/first-tussle";
import type { Expression } from "./face";
import type { FawnMove } from "./poses";

/** How long a move eases in from the one before (s). */
export const EASE_IN = 0.14;
/** How long its coat takes to turn when the note sounds (s). */
export const COAT_SECONDS = 1;
/** How long it giggles when you hit it (s). */
export const GIGGLE_SECONDS = 0.9;

interface StepLook {
  move: FawnMove;
  expression: Expression;
  /** The move is held at this moment of it (s), not played. */
  held?: number;
}
const contact = FIRST_TUSSLE.headbutt.contact;
const LOOKS: Record<TussleStep, StepLook> = {
  hello: { move: "stand", expression: "curious" },
  trot: { move: "walk", expression: "determined" },
  wobble: { move: "stand", expression: "blink" },
  headbutt: { move: "headbutt", expression: "determined" },
  miss: { move: "sit", expression: "curious" },
  dizzy: { move: "sit", expression: "happy" },
  bonk: { move: "headbutt", expression: "curious", held: contact },
  note: { move: "headbutt", expression: "happy", held: contact },
};

/**
 * The steps a screen has heard of, so it can draw the one that was on at
 * the moment it shows (other fighters are drawn a little in the past).
 */
export class StepLine {
  private steps: TussleSnapshot[] = [];
  hear(tussle: TussleSnapshot) {
    const last = this.steps.at(-1);
    if (last && tussle.since < last.since) this.steps = [];
    else if (last?.step === tussle.step && last.since === tussle.since) return;
    this.steps.push(tussle);
    if (this.steps.length > 6) this.steps.shift();
  }
  /** The step on at `time` (the room's), and the one before it. */
  at(time: number) {
    let i = this.steps.length - 1;
    while (i > 0 && this.steps[i].since > time) i--;
    return { now: this.steps[i], before: this.steps[i - 1] };
  }
}

export interface TussleLook {
  move: FawnMove;
  t: number;
  expression: Expression;
  from?: { move: FawnMove; t: number; mix: number };
  /** How much of its coat has turned: 0 the newborn's, 1 the tuned one. */
  coat: number;
}

const ramp = (v: number) => {
  const x = Math.max(0, Math.min(1, v));
  return x * x * (3 - 2 * x);
};

/** Its look at `time`, `hitAt` when you last hit it (both the room's, s). */
export function tussleLook(
  line: StepLine,
  time: number,
  hitAt = -Infinity,
): TussleLook {
  const { now, before } = line.at(time);
  const look = LOOKS[now.step];
  const age = Math.max(0, time - now.since);
  const moment = (step: StepLook, t: number) => step.held ?? t;
  const giggles =
    now.step === "trot" && time >= hitAt && time - hitAt < GIGGLE_SECONDS;
  const was = before && LOOKS[before.step];
  // A held headbutt goes on from the headbutt itself: nothing to ease.
  const eases = was && was.move !== look.move && age < EASE_IN;
  return {
    move: look.move,
    t: moment(look, age),
    expression: giggles ? "happy" : look.expression,
    ...(eases
      ? {
          from: {
            move: was.move,
            t: moment(was, time - before.since),
            mix: ramp(age / EASE_IN),
          },
        }
      : {}),
    coat: now.step === "note" ? ramp(age / COAT_SECONDS) : 0,
  };
}
