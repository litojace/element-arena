import { type Reply } from "../../../../packages/shared/src/index";
import {
  setEventId,
  setInputSessionReady,
  setLocal,
  setMyId,
  setOwedSteps,
  setPending,
  setSeq,
} from "../app/app-state";
import { scene } from "../battle/arena-scene";
import { stopControls } from "../input/controls";
import type { SessionDeps as Deps } from "../main";

/*
 * Taking up a seat the server gave you (docs/code-health-plan.md, step
 * D9): your id, a fresh input session, and the battle's buffers emptied.
 * Moved out of main.ts as it was; what it uses of main.ts is handed over
 * once (bindIdentity), right after the socket is made.
 */

// main.ts's part, bound once by bindIdentity.
let impacts!: Deps["impacts"],
  lobbySelection!: Deps["lobbySelection"],
  remoteFrames!: Deps["remoteFrames"],
  shotTimeline!: Deps["shotTimeline"],
  timeline!: Deps["timeline"];
export function bindIdentity(deps: Deps) {
  ({ impacts, lobbySelection, remoteFrames, shotTimeline, timeline } = deps);
}

export function identity(reply: Reply) {
  if (!reply.ok) return;
  lobbySelection.reset();
  setMyId(reply.id!);
  setSeq(0);
  setPending([]);
  setOwedSteps(0);
  setEventId(0);
  scene?.hydrateNextSnapshot();
  // A resumed connection (often after the page was in the background):
  // check the fighters' art is still there (rig-health.ts).
  scene?.checkArtSoon("resume");
  setLocal(undefined);
  setInputSessionReady(true);
  stopControls();
  remoteFrames.clear();
  timeline.clear();
  shotTimeline.clear();
  impacts.clear();
  sessionStorage.setItem("arena-token", reply.token!);
}
