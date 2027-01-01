/**
 * What the server saved of a story stage (`story-result`, story-finish.ts),
 * kept by room until the next room's, and what it says of the fight: the
 * stars you hold, and whether you won.
 */
import type { Fighter, Snapshot } from "../../../../packages/shared/src/index";
import {
  storyResultMessageSchema,
  type StoryResultMessage,
} from "../../../../packages/shared/src/story/result";
import { CLEAR_STAR } from "../../../../packages/shared/src/story/star-goals";
import { seatTeam } from "../room/pick-room-data";
import { noteStageWon } from "./finished-chapters";

let latest: { code: string; result: StoryResultMessage } | undefined;

/**
 * The server's `story-result`, checked at the edge and kept for the room
 * it came in (`code`); false when it isn't one.
 */
export function noteStoryResult(code: string | undefined, data: unknown) {
  const parsed = storyResultMessageSchema.safeParse(data);
  if (!parsed.success || !code) {
    console.warn("story-result: not a story result", {
      room: code,
      issues: parsed.error?.issues.map((i) => i.path.join(".")),
    });
    return false;
  }
  latest = { code, result: parsed.data };
  if (parsed.data.recorded) noteStageWon(parsed.data.stageId);
  for (const check of [...saveWaiters]) check();
  return true;
}

/** How long Leave waits for a win's save before opening the map anyway. */
export const SAVE_WAIT_MS = 6000;
const saveWaiters = new Set<() => void>();
const saveEnded = (code: string) =>
  latest?.code === code && latest.result.status !== "saving";

/**
 * Resolves once room `code`'s result is past "saving" (saved, unavailable
 * or lost): true, or false after `timeoutMs` without it. The map reads
 * the player's stars from the server, so it opens after the save.
 */
export function whenStorySaveEnds(
  code: string,
  timeoutMs = SAVE_WAIT_MS,
): Promise<boolean> {
  if (saveEnded(code)) return Promise.resolve(true);
  return new Promise((resolve) => {
    const done = (ended: boolean) => {
      clearTimeout(timer);
      saveWaiters.delete(check);
      resolve(ended);
    };
    const check = () => {
      if (saveEnded(code)) done(true);
    };
    const timer = setTimeout(() => done(false), timeoutMs);
    saveWaiters.add(check);
  });
}

/** This room's saved result, once the server has sent it. */
export function storyResultOf(state: Snapshot) {
  return latest &&
    latest.code === state.code &&
    latest.result.stageId === state.story?.stageId &&
    latest.result.encore === state.story.encore
    ? latest.result
    : undefined;
}

/** The stars the kept result saved, if it is stage `id`'s: 0 otherwise. */
export const savedStars = (id: string): number =>
  latest?.result.stageId === id ? (latest.result.recorded?.stars ?? 0) : 0;

/** For tests: forget the kept result. */
export const forgetStoryResult = () => (latest = undefined);

/**
 * The stars to show: what you hold now (the database's answer), else what
 * this fight earned; a win always earns the first star, even before the
 * server says.
 */
export function heldStars(
  won: boolean,
  result: StoryResultMessage | undefined,
) {
  return result?.recorded?.stars ?? result?.stars ?? (won ? CLEAR_STAR : 0);
}

/** Whether the stage is won: by the server, once it has said. */
export const stageWon = (
  state: Snapshot,
  me: Fighter,
  result: StoryResultMessage | undefined,
) => (result ? result.status !== "lost" : storyWon(state, me));
/** Whether you won: your side's, your own, or the raid's result. */
function storyWon(state: Snapshot, me: Fighter) {
  if (state.raid) return state.raid.result === "victory";
  if (state.mode === "teams") return state.winnerTeam === seatTeam(state, me);
  return state.winner === me.id;
}
