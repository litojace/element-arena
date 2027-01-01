import { randomBytes } from "node:crypto";
import type { Socket } from "socket.io";
import {
  TRAINING_STEPS,
  trainingHoldSchema,
  trainingStartSchema,
  type Reply,
} from "../../../../packages/shared/src/index.js";
import type { AccountProvider } from "../accounts.js";
import type { Arena } from "../simulation.js";
import type { TrainingProgress } from "../training/progress.js";
import {
  TrainingArena,
  type TrainingReport,
} from "../training/training-arena.js";
import type { StoryContext } from "./story.js";

/*
 * The training match (docs/onboarding.md): opening its private room, holding
 * its time while the player reads the skip question, and skipping it. What
 * it was worth is saved here, from what the room saw.
 */
export interface TrainingContext extends Omit<StoryContext, "story"> {
  reply: (cb: unknown, value: Reply) => void;
  withRoom: (
    cb: unknown,
    action: (arena: Arena, id: string) => void,
    rateLimited?: boolean,
  ) => void;
  accounts: AccountProvider;
  trainings: TrainingProgress;
}

export function registerTrainingHandlers(
  socket: Socket,
  {
    requirePlayer,
    allowed,
    account,
    reply,
    fail,
    getSession,
    updating,
    stopWatching,
    releaseDisconnected,
    attach,
    withRoom,
    enableCourts,
    broadcast,
    log,
    accounts,
    trainings,
    rooms,
    sessions,
  }: TrainingContext,
) {
  /** The training is over: the log line, and (not a replay) the account's. */
  const ended = async (
    arena: TrainingArena,
    accountId: string,
    report: TrainingReport,
  ) => {
    log("arena-training", {
      ...report,
      steps: TRAINING_STEPS.length,
      replay: arena.replay,
    });
    if (arena.replay || report.result === "left") return;
    trainings.forget(accountId);
    try {
      const coins = await accounts.recordTraining?.({
        accountId,
        result: report.result,
        reached: report.reached,
      });
      arena.coins = coins ?? 0;
    } catch (error) {
      arena.coins = 0;
      log("arena-training-unsaved", {
        result: report.result,
        error: error instanceof Error ? error.message : String(error),
      });
    }
    if (rooms.get(arena.code) === arena) broadcast(arena);
  };

  socket.on("training", (data: unknown, cb: unknown) => {
    stopWatching();
    if (!requirePlayer(cb)) return;
    if (!allowed(15)) return fail(cb, "Too many requests.");
    const result = trainingStartSchema.safeParse(data);
    if (!result.success) return fail(cb, "Choose a valid display name.");
    if (getSession(socket.id))
      return fail(cb, "Leave your current room first.");
    if (updating(cb)) return;
    releaseDisconnected();
    const accountId = account()!.id;
    if ([...sessions.values()].some((s) => s.accountId === accountId))
      return fail(cb, "This account already has a room.");
    if (rooms.size >= 500)
      return fail(cb, "The arena is busy. Please try again later.");
    let code: string;
    do {
      code = randomBytes(12).toString("hex");
    } while (rooms.has(code));
    const { replay } = result.data;
    const arena: TrainingArena = new TrainingArena(code, {
      from: replay ? 0 : trainings.from(accountId),
      replay,
      onStep: (step) => {
        if (!replay) trainings.reached(accountId, step);
      },
      onEnd: (report) => void ended(arena, accountId, report),
    });
    enableCourts(arena);
    rooms.set(code, arena);
    attach(arena, result.data.name, cb, false);
    arena.open();
    broadcast(arena);
  });
  const withTraining = (cb: unknown, action: (arena: TrainingArena) => void) =>
    withRoom(cb, (arena) => {
      if (!(arena instanceof TrainingArena))
        return fail(cb, "This room is not a training match.");
      action(arena);
      reply(cb, { ok: true });
      broadcast(arena);
    });
  socket.on("training-hold", (data: unknown, cb: unknown) => {
    const result = trainingHoldSchema.safeParse(data);
    if (!result.success) return fail(cb, "Invalid training request.");
    withTraining(cb, (arena) => arena.hold(result.data.held));
  });
  socket.on("training-skip", (_data: unknown, cb: unknown) =>
    withTraining(cb, (arena) => arena.skip()),
  );
}
