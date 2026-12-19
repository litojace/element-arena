/**
 * A story room's result, once it is finished: a win is saved and paid
 * through the story service (service.ts: the database pays each reward
 * once), with the stars the room's own facts earned (story-run.ts); a
 * loss saves nothing. The player's game is told what was saved
 * (`story-result`), and its wallet to refresh.
 *
 * Called by the server every tick for every room, as its other results
 * are (server.ts, saveResults): it acts once per run.
 */
import { AccountError } from "../accounts.js";
import type { Arena } from "../simulation.js";
import { storyRunOf } from "./story-arena.js";
import type { StoryRun } from "./story-run.js";
import type { StoryService } from "./service.js";

/** What the player's game is sent when a stage's result is known. */
export interface StoryResultMessage {
  stageId: string;
  encore: boolean;
  status: StoryRun["status"];
  /** The stars this fight earned. */
  stars: number;
  seconds: number;
  /** The database's answer for a saved win: the stage's stars now, and what was paid. */
  recorded?: StoryRun["recorded"];
}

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
    deps.tell(accountId, "story-result", message(run));
  }
  if (run.status !== "won") return true;
  run.status = "saving";
  void deps.story
    .recordStage({
      accountId,
      stageId: run.start.stage.id,
      stars: run.stars,
      seconds: run.facts.seconds,
      champion: run.facts.champion,
      encore: run.start.plan.encore,
    })
    .then((recorded) => {
      run.recorded = recorded;
      run.status = "saved";
      run.told = true;
      deps.tell(accountId, "story-result", message(run));
      deps.tell(accountId, "account-changed");
      deps.tell(accountId, "economy-changed");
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
      deps.tell(accountId, "story-result", message(run));
      deps.broadcast(arena);
    });
  return true;
}
