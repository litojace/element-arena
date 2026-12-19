/**
 * Development builds only (main.ts imports this under
 * `import.meta.env.DEV`, so production leaves it out): start a story stage
 * to play it, before the stage-select screen exists (docs/story/
 * handoff-step4.md on claude/story-step4-handoff, "PR E").
 *
 * - `?story-stage=c1-t1` starts it once the Lobby is up (`&story-encore=1`
 *   for its Encore).
 * - `window.__storyStage.start(id, encore?)` starts one from a visual test
 *   and resolves with the server's reply.
 *
 * It asks as the Lobby's bot match does (`bot-match`, lobby/menu.ts), with
 * `story-stage` instead; the server checks the switch, the release list and
 * the player's own progress, and its refusals toast as any reply's do
 * (net/request.ts). The result (`story-result`) shows as a toast. The
 * words are English: no player sees this tool.
 */
import type { Socket } from "socket.io-client";
import type { Reply } from "../../../../packages/shared/src/index";
import { STORY_CONTENT } from "../../../../packages/shared/src/story/releases";
import type { StoryResultMessage } from "../../../../packages/shared/src/story/result";
import type { StoryStageRequest } from "../../../../packages/shared/src/story/room-plan";
import { starCount } from "../../../../packages/shared/src/story/star-goals";
import {
  accountsUI,
  connected,
  myId,
  selected,
  setStoryStage,
} from "../app/app-state";
import { toast } from "../app/toast";
import { identity } from "../net/identity";
import { request } from "../net/request";
import { storyScreensAllowed } from "./story-flag";

/** Start the stage `id` (its Encore with `encore`) as your fighter. */
export async function startStoryStage(
  id: string,
  encore = false,
): Promise<Reply> {
  if (!storyScreensAllowed())
    throw new Error("story-stage-dev: story screens are off in this build");
  if (myId) {
    toast("Leave your current room first.", "warn");
    return { ok: false, error: "in a room" };
  }
  if (!connected) {
    toast("Waiting for the server.", "warn");
    return { ok: false, error: "not connected" };
  }
  const ask: StoryStageRequest = {
    stageId: id,
    encore,
    character: selected,
    name: accountsUI?.account?.displayName?.slice(0, 20) || "Player",
    content: STORY_CONTENT,
  };
  const reply = await request("story-stage", ask);
  identity(reply);
  if (reply.ok && reply.code)
    setStoryStage({ stageId: id, encore, code: reply.code });
  return reply;
}

/** The toast's words for a stage's result (stars as ★, from their bits). */
export function storyResultLine(r: StoryResultMessage): string {
  const stage = `${r.stageId}${r.encore ? " (Encore)" : ""}`;
  const stars = (bits: number) => "★".repeat(starCount(bits)) || "no stars";
  if (r.status === "lost") return `${stage}: lost after ${r.seconds}s.`;
  if (r.status === "unavailable")
    return `${stage}: won (${stars(r.stars)}), but it couldn't be saved.`;
  const now = r.recorded ? `; saved ${stars(r.recorded.stars)}` : "";
  const paid = r.recorded?.paid.length
    ? `, ${r.recorded.paid.length} reward(s) paid`
    : "";
  return `${stage}: won in ${r.seconds}s (${stars(r.stars)}${now}${paid}).`;
}

/** Listen for results, and start the URL's stage when the Lobby first shows. */
export function openStageFromUrl(socket: Socket) {
  socket.on("story-result", (r: StoryResultMessage) =>
    toast(storyResultLine(r), r.status === "saved" ? "ok" : "warn"),
  );
  (window as unknown as { __storyStage?: unknown }).__storyStage = {
    start: (id: string, encore?: boolean) => startStoryStage(id, encore),
  };
  const params = new URLSearchParams(location.search);
  const id = params.get("story-stage");
  if (!id) return;
  const encore = params.get("story-encore") === "1";
  // Started once the Lobby is up and the server answers.
  const ready = () => !!document.querySelector(".lobby-layer") && connected;
  const start = () =>
    void startStoryStage(id, encore).catch((error: unknown) =>
      console.error(error),
    );
  if (ready()) return start();
  const timer = window.setInterval(() => {
    if (!ready()) return;
    window.clearInterval(timer);
    start();
  }, 250);
}
