/**
 * A story room's result, once it is finished: a win is saved and paid
 * through the story service (service.ts: the database pays each reward
 * once), with the stars the room's own facts earned (story-run.ts); a
 * loss saves nothing, but is counted for the next go. The player's game is told (`story-result`) a loss
 * at once; a win's stars at once, while it saves, then what was saved;
 * and its wallet to refresh.
 *
 * Called by the server every tick for every room, as its other results
 * are (server.ts, saveResults): it acts once per run.
 */
import type { StoryResultMessage } from "../../../../packages/shared/src/story/result.js";
import { AccountError } from "../accounts.js";
import type { Arena } from "../simulation.js";
import { storyRunOf } from "./story-arena.js";
import type { StoryRun } from "./story-run.js";
import type { StoryService } from "./service.js";

export interface StoryFinishDeps {
  story: StoryService;
  /** Send this account's games an event. */
  tell: (accountId: string, event: string, payload?: unknown) => void;
  /** The room changed: send it. */
  broadcast: (arena: Arena) => void;
  log: (event: string, details: Record<string, unknown>) => void;
}

const message = (run: StoryRun): StoryResultMessage => ({
  stageId: run.start.stage.id,
  encore: run.start.plan.encore,
  status: run.status,
  stars: run.stars,
  seconds: run.facts.seconds,
  ...(run.recorded ? { recorded: run.recorded } : {}),
});

/** Tell the player's game where its stage's result stands; saved, its wallet too. */
function tellResult(run: StoryRun, tell: StoryFinishDeps["tell"]) {
  const { accountId } = run.start;
  tell(accountId, "story-result", message(run));
  if (run.status !== "saved") return;
  tell(accountId, "account-changed");
  tell(accountId, "economy-changed");
}

/**
 * The player is back in a room whose stage ended while they were away (a
 * call as they won): the result was sent to nobody then, and their game
 * said "saving your stars" until they left. Nothing for a stage still
 * fought, or for any other room.
 */
export function tellStoryResultAgain(
  arena: Arena,
  tell: StoryFinishDeps["tell"],
) {
  const run = storyRunOf(arena);
  if (run && run.status !== "fighting" && run.status !== "won")
    tellResult(run, tell);
}

/**
 * Handle a story room's end; false for any other room (the caller saves
 * those its own way). A story room never files a match, so it pays no
 * match coins and bumps no bot-win mission.
 */
export function finishStoryStage(arena: Arena, deps: StoryFinishDeps) {
  const run = storyRunOf(arena);
  if (!run) return false;
  const { accountId } = run.start;
  if (run.status === "lost" && !run.told) {
    run.told = true;
    deps.story.stageLost({
      accountId,
      stageId: run.start.stage.id,
      seconds: run.facts.seconds,
      encore: run.start.plan.encore,
    });
    tellResult(run, deps.tell);
  }
  if (run.status !== "won") return true;
  run.status = "saving";
  // The stars this fight earned, at once: the results show them while the
  // database saves (the next message says what it saved).
  tellResult(run, deps.tell);
  void deps.story
    .recordStage({
      accountId,
      stageId: run.start.stage.id,
      stars: run.stars,
      seconds: run.facts.seconds,
      champion: run.facts.champion,
      encore: run.start.plan.encore,
      early: run.start.early,
    })
    .then((recorded) => {
      run.recorded = recorded;
      run.status = "saved";
      run.told = true;
      tellResult(run, deps.tell);
      deps.broadcast(arena);
    })
    .catch((error: unknown) => {
      run.status = "unavailable";
      // The stage and why, never the account.
      deps.log("arena-story-unsaved", {
        stage: run.start.stage.id,
        encore: run.start.plan.encore,
        stars: run.stars,
        error: error instanceof Error ? error.message : String(error),
        ...(error instanceof AccountError && error.detail
          ? { detail: error.detail.slice(0, 300) }
          : {}),
      });
      run.told = true;
      tellResult(run, deps.tell);
      deps.broadcast(arena);
    });
  return true;
}
