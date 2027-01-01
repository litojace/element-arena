/**
 * A new player's way in (docs/onboarding.md; owner, 1 Jan 2027): one loading,
 * the training match, its end, choosing a fighter, and only then the Lobby
 * with what it has to say. The training opens by itself under the loading
 * curtain (startup-curtain.ts) and never from the Lobby: where the curtain
 * had to lift without it, PLAY leads there.
 */
import {
  accountsUI,
  connected,
  friendToOpen,
  myId,
  state,
  watching,
} from "../app/app-state";
import { arenaLoading, arenaProgress } from "../battle/battle-renderer";
import { cameByLink, pendingInvite } from "../invite";
import { party } from "../party/party";
import { curtainHeld } from "../server-connection";
import {
  choosingFighter,
  lookAgain,
  startTraining,
  trainingAsking,
  trainingDue,
} from "./training-entry";

/** What the curtain waits for: the room, then its arena (how far, 0 to 1). */
export type FirstBattleStage = "room" | { arena: number } | "ready";

/** The account whose Lobby came first this visit (no room, no answer in
 *  time): from there, PLAY leads to the training. */
let onTheirLobby: string | undefined;
let opening = false;

/** They came for somebody: an invite, a link, a party, a match to watch. */
const friendsFirst = () =>
  cameByLink ||
  !!pendingInvite() ||
  !!friendToOpen ||
  !!watching ||
  (party?.members.length ?? 0) > 1;

/** It opens by itself, under the curtain that is up. */
const comes = () =>
  curtainHeld() && onTheirLobby !== accountsUI?.account?.id && !friendsFirst();

/** The account hasn't said yet whether it is due: the curtain waits a moment. */
export const firstBattleAsked = () => comes() && trainingAsking();

/** Where its opening has got to; undefined when there is none. */
export function firstBattleStage(): FirstBattleStage | undefined {
  if (myId && state?.phase === "playing" && state.training) {
    // (The room is here a moment before its battle is drawn.)
    if (!document.body.classList.contains("battle-active")) return "room";
    return arenaLoading(state) ? { arena: arenaProgress(state) } : "ready";
  }
  return opening || (!myId && comes() && trainingDue()) ? "room" : undefined;
}

/** The training comes first, and then choosing a fighter: what comes up on
 *  the Lobby by itself (the guest's warning, the tour, a gift) waits. */
export const firstBattleAhead = () =>
  choosingFighter() ||
  opening ||
  !!state?.training ||
  firstBattleAsked() ||
  firstBattleStage() !== undefined;

/** The curtain lifted without it: what waited for it may come now. */
let waiting: ReturnType<typeof setInterval> | undefined;
function lookAfterCurtain() {
  waiting ??= setInterval(() => {
    if (curtainHeld()) return;
    clearInterval(waiting);
    waiting = undefined;
    if (myId) return;
    onTheirLobby = accountsUI?.account?.id;
    lookAgain();
  }, 200);
}

/** Opens it once all it needs is here. Asked with every change of the Lobby
 *  under the curtain. */
export function openFirstBattle() {
  if (firstBattleAsked()) lookAfterCurtain();
  if (opening || myId || !connected || !comes() || !trainingDue()) return;
  // The profile as it was last time: the fresh one is on its way. And a room
  // to go back to (the training they closed, perhaps) is tried first.
  if (accountsUI?.fromCopy || sessionStorage.getItem("arena-token")) return;
  opening = true;
  void startTraining()
    .catch((error: unknown) =>
      console.warn("training: the first battle didn't open", error),
    )
    .finally(() => {
      opening = false;
      if (myId) return;
      onTheirLobby = accountsUI?.account?.id;
      lookAfterCurtain();
    });
}
