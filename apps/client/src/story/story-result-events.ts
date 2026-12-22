/**
 * The server's `story-result` (story-finish.ts): kept for the room it came
 * in (story-results.ts), and the results drawn again if they are up.
 * A saved win of a Keeper stage also reads your den's Keepers again.
 * Registered once by main.ts, which hands over the battle's redraw (a
 * static import of the battle's HUD here would load its stylesheets ahead
 * of their place: tests/unit/css-order.test.ts).
 */
import type { Socket } from "socket.io-client";
import { keepersBefriended } from "../../../../packages/shared/src/den-keepers";
import { storyResultMessageSchema } from "../../../../packages/shared/src/story/result";
import { state } from "../app/app-state";
import { noteStoryResult } from "./story-results";

export function listenStoryResults(
  socket: Socket,
  redraw: () => void,
  keeperWon: () => void,
) {
  socket.on("story-result", (data: unknown) => {
    if (!noteStoryResult(state?.code, data)) return;
    if (bringsKeeper(data)) keeperWon();
    if (state?.phase === "finished") redraw();
  });
}

/** A saved win of a chapter's Keeper stage: one more may live in your den. */
export function bringsKeeper(data: unknown) {
  const { data: result } = storyResultMessageSchema.safeParse(data);
  return (
    result?.status === "saved" && keepersBefriended([result.stageId]).length > 0
  );
}
