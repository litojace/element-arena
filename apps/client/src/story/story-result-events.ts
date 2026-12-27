/**
 * The server's `story-result` (story-finish.ts): kept for the room it came
 * in (story-result-store.ts), and the results drawn again if they are up.
 * Registered once by main.ts, which hands over the battle's redraw (a
 * static import of the battle's HUD here would load its stylesheets ahead
 * of their place: tests/unit/css-order.test.ts).
 */
import type { Socket } from "socket.io-client";
import { state } from "../app/app-state";
import { noteStoryResult } from "./story-result-store";

export function listenStoryResults(socket: Socket, redraw: () => void) {
  socket.on("story-result", (data: unknown) => {
    if (noteStoryResult(state?.code, data) && state?.phase === "finished")
      redraw();
  });
}
