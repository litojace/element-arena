import { z } from "zod";
import type { Input, Vec } from "./index.js";

/*
 * The training match (docs/onboarding.md): a new player's first battle. What
 * the server's room (apps/server/src/training/) and the client's guide
 * (apps/client/src/training/) both need to know: the steps in order, the
 * press each waits for, and what a snapshot says about them.
 */

/** The fighter every new player learns with, and who they learn against. */
export const TRAINING_FIGHTER = "pyranda";
export const TRAINING_RIVAL = "glacelle";
/** Coins for a training played to its end, once per account. */
export const TRAINING_REWARD = 100;

/** A press a step can wait for. */
export type TrainingAction =
  "basic" | "dash" | "skill0" | "skill1" | "skill2" | "skill3";

export interface TrainingStep {
  id: string;
  /** What the step teaches; absent where nothing has to be pressed. */
  action?: TrainingAction;
}
/** In the order they are played. Hot Coals before the Mortar: her combo. */
export const TRAINING_STEPS = [
  { id: "move" },
  { id: "attack", action: "basic" },
  { id: "coals", action: "skill1" },
  { id: "mortar", action: "skill0" },
  { id: "curtain", action: "skill2" },
  { id: "dash", action: "dash" },
  { id: "ultimate", action: "skill3" },
  { id: "finish" },
] as const satisfies readonly TrainingStep[];
export type TrainingStepId = (typeof TRAINING_STEPS)[number]["id"];

/** The action a step waits for, if it waits for one. */
export const trainingAction = (index: number): TrainingAction | undefined =>
  (TRAINING_STEPS[index] as TrainingStep | undefined)?.action;

/** Does this input press `action`? */
export function pressesAction(
  input: Pick<Input, "basic" | "dash" | "skill">,
  action: TrainingAction,
): boolean {
  if (action === "basic") return input.basic;
  if (action === "dash") return input.dash;
  return input.skill === Number(action.slice("skill".length));
}

/** What every snapshot of a training room says. */
export interface TrainingSnapshot {
  /** Index in TRAINING_STEPS; its length once the lesson is over. */
  step: number;
  /** Time is stopped until the step's action is pressed. */
  waiting: boolean;
  /** Time is stopped by the player (the skip question, Settings). */
  held: boolean;
  /** Where to walk (the `move` step). */
  spot?: Vec & { r: number };
  /** Played again from How to play: no reward, nothing saved. */
  replay: boolean;
  /** Coins this training paid, once the server has saved it. */
  coins?: number;
}

export const trainingStartSchema = z
  .object({
    name: z.string().trim().min(1).max(20),
    replay: z.boolean(),
  })
  .strict();
export const trainingHoldSchema = z.object({ held: z.boolean() }).strict();

/** How a training ended, as the account keeps it. */
export type TrainingResult = "done" | "skipped";
/** What the account says: how it ended, and whether the first battle is one. */
export const trainingStateSchema = z.object({
  result: z.enum(["done", "skipped"]).nullable(),
  due: z.boolean(),
});
export type TrainingState = z.infer<typeof trainingStateSchema>;
