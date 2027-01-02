import { type Reply } from "../../../../packages/shared/src/index";
import { t } from "../i18n";
import { accountsUI } from "../app/app-state";
import { toast } from "../app/toast";
import type { RequestDeps as Deps } from "../main";

/*
 * Asking the server (docs/code-health-plan.md, step D6): one event, its
 * reply, and a toast when the server is unreachable. Moved out of main.ts
 * as it was; the socket is handed over once (bindRequest), as soon as it
 * is made.
 */

// main.ts's part, bound once by bindRequest.
let socket!: Deps["socket"];
export function bindRequest(deps: Deps) {
  ({ socket } = deps);
}

/**
 * Where others see you next, or a match begins: a skin tapped just before is
 * saved first (accounts.ts wardrobe), so it is the one they see.
 */
const SHOWS_YOU = new Set([
  "create",
  "join",
  "quick-join",
  "bot-match",
  "practice",
  "story-stage",
  "training",
  "ready",
  "instructions-ready",
  "party-ready",
  "rematch",
]);

/** Ask the server; `quiet`: a background read that never shows a toast. */
export function request(
  event: string,
  data: unknown = {},
  quiet = false,
): Promise<Reply> {
  const settling = SHOWS_YOU.has(event)
    ? accountsUI?.wardrobe.settle()
    : undefined;
  return settling
    ? settling.then(() => send(event, data, quiet))
    : send(event, data, quiet);
}
function send(event: string, data: unknown, quiet: boolean): Promise<Reply> {
  if (!socket.connected) return Promise.resolve({ ok: false });
  const connectionId = socket.id;
  return new Promise((resolve) =>
    socket
      .timeout(5000)
      .emit(event, data, (error: Error | null, reply: Reply) => {
        // Auth switches and genuine reconnects invalidate old requests. Do not
        // report their cancelled acknowledgements as a server failure.
        if (!socket.connected || socket.id !== connectionId)
          return resolve({ ok: false });
        if (error) {
          if (!quiet) toast(t("hub.toast.noResponse"), "error");
          resolve({ ok: false });
        } else {
          if (!reply.ok && reply.error && !quiet) toast(reply.error, "error");
          resolve(reply);
        }
      }),
  );
}
