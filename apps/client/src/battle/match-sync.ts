import { accountsUI, connected, myId, state, watching } from "../app/app-state";
import { party } from "../party/party";
import { syncHub } from "../lobby/hub";

/*
 * What follows a match beside its HUD, with every snapshot
 * (docs/code-health-plan.md, step D4): the hub's bookkeeping, run only
 * when something it reads changed.
 */

/**
 * What the hub's own bookkeeping (syncHub) last saw from a battle. It runs
 * with every snapshot, 30 times a second, and nearly always finds nothing
 * new: it closes the Lobby and the Plaza, places the chat button, repaints
 * its badge. So in a battle it runs when something it reads changed, and
 * once a second besides (a setting changed in the battle menu, an account
 * that finished loading).
 */
let battleHubSeen = "";
export function syncHubInBattle() {
  const s = state;
  const key = s
    ? `${s.code}:${s.phase}:${!!s.practice}:${!!s.vsBot}:${s.mode ?? ""}:${s.players.length}:${s.watchers?.length ?? 0}:${s.raid ? s.raid.partySize : "-"}:${myId ?? ""}:${watching ?? ""}:${connected}:${!!party}:${!!accountsUI?.account}:${Math.floor(performance.now() / 1000)}`
    : "";
  if (s && key === battleHubSeen) return;
  battleHubSeen = key;
  syncHub();
}
