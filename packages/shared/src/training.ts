import { z } from "zod";
import type { Input, Orb, Vec } from "./index.js";

/*
 * The training match (docs/onboarding.md): a new player's first battle. What
 * the server's room (apps/server/src/training/) and the client's guide
 * (apps/client/src/training/) both need to know: the steps in order, the
 * press each waits for, and what a snapshot says about them.
 */

/** The fighter every new player learns with, and who they learn against. */
export const TRAINING_FIGHTER = "pyranda";
export const TRAINING_RIVAL = "glacelle";
/** The one hit before the green orb leaves the player this share of their
 *  health, never less. */
export const TRAINING_HURT_TO = 0.6;
/** Coins for a training played to its end, once per account. */
export const TRAINING_REWARD = 100;

/** A press a step can wait for; `move` is a push of the stick or the keys. */
export type TrainingAction =
  "basic" | "dash" | "move" | "skill0" | "skill1" | "skill2" | "skill3";

export interface TrainingStep {
  id: string;
  /** What the step teaches; absent where nothing has to be pressed. */
  action?: TrainingAction;
}
/** In the order they are played. Hot Coals before the Mortar: her combo; the
 *  gold orb before the ultimate, which it fills. */
export const TRAINING_STEPS = [
  { id: "move" },
  { id: "attack", action: "basic" },
  { id: "coals", action: "skill1" },
  { id: "mortar", action: "skill0" },
  { id: "curtain", action: "skill2" },
  { id: "dash", action: "dash" },
  { id: "heal", action: "move" },
  { id: "charge" },
  { id: "ultimate", action: "skill3" },
  { id: "finish" },
] as const satisfies readonly TrainingStep[];
export type TrainingStepId = (typeof TRAINING_STEPS)[number]["id"];

/** The action a step waits for, if it waits for one. */
export const trainingAction = (index: number): TrainingAction | undefined =>
  (TRAINING_STEPS[index] as TrainingStep | undefined)?.action;

/** A push this far (of a full one) is meant to walk. */
const PUSH = 0.3;
/** Does this input press `action`? */
export function pressesAction(
  input: Pick<Input, "basic" | "dash" | "skill" | "dx" | "dy">,
  action: TrainingAction,
): boolean {
  if (action === "move") return Math.hypot(input.dx, input.dy) > PUSH;
  if (action === "basic") return input.basic;
  if (action === "dash") return input.dash;
  return input.skill === Number(action.slice("skill".length));
}

/*
 * The way out of Frost Bloom (the `dash` step): every direction is one of
 * WAYS, so the room and the device agree on which of them leave the ice.
 */
export const WAYS = 16;
/** How far from where it starts a dash ends, the thumb held all along. */
export const DASH_REACH = 185;
export interface WayOut {
  /** The one to show, of WAYS. */
  dir: number;
  /** A bit for each way a dash leaves the ice by. */
  open: number;
  ice: Vec & { r: number };
}
type Move = Pick<Input, "dx" | "dy">;
/** Which of WAYS a move goes, counted from the right, clockwise; none (-1)
 *  for a stick at rest. */
export const wayOf = ({ dx, dy }: Move): number =>
  Math.hypot(dx, dy) < 0.05
    ? -1
    : (Math.round((Math.atan2(dy, dx) / (Math.PI * 2)) * WAYS) + WAYS) % WAYS;
export const wayMove = (way: number): Move => ({
  dx: Math.cos((way / WAYS) * Math.PI * 2),
  dy: Math.sin((way / WAYS) * Math.PI * 2),
});
/** Would a dash along this move leave the ice? */
export const leadsOut = (out: WayOut, move: Move): boolean => {
  const way = wayOf(move);
  return way >= 0 && (out.open & (1 << way)) !== 0;
};

/** A place to walk to, and the orb that lies there (if one does). */
export interface TrainingSpot extends Vec {
  r: number;
  orb?: Orb["kind"];
}

/** What every snapshot of a training room says. */
export interface TrainingSnapshot {
  /** Index in TRAINING_STEPS; its length once the lesson is over. */
  step: number;
  /** Time is stopped until the step's action is pressed. */
  waiting: boolean;
  /** Time is stopped by the player (the skip question, Settings). */
  held: boolean;
  /** Where to walk: the light of the `move` step, or the orb that is out. */
  spot?: TrainingSpot;
  /** The green orb has just been taken (the `heal` step). */
  healed?: boolean;
  /** Which way to dash (the `dash` step, while time stands still). */
  way?: WayOut;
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
