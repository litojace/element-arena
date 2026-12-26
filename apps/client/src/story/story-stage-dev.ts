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
 * It asks through story-start.ts, as a stage's Play again does; the
 * result shows on the stage's own results (results/end/story-end.ts). Its own
 * toasts are English: no player sees this tool.
 */
import type { Reply } from "../../../../packages/shared/src/index";
import { connected, myId } from "../app/app-state";
import { toast } from "../app/toast";
import { storyScreensAllowed } from "./story-flag";
import { askStoryStage } from "./story-start";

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
  return askStoryStage(id, encore);
}

/** Start the URL's stage when the Lobby first shows. */
export function openStageFromUrl() {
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
