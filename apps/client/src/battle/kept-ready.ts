/**
 * "I'm ready" tapped before this device has everything the fight needs: the
 * tap is kept here, on this device, and told to the room once, when all of it
 * is in. Until then the room, and everyone in it, sees a player who is not
 * ready. A second tap takes it back.
 */
import { myId, onStateChange, state } from "../app/app-state";
import { pressGuard } from "../story/press-guard";
import { sayReady } from "./say-ready";

/** What a briefing's ready button says: the device still loads, the tap is
 *  kept until it has, ready can be said, the room knows. */
export type ReadyState = "loading" | "kept" | "ready" | "sent";

interface KeptTap {
  /** The briefing it was for. */
  briefing: string;
  /** On its way to the room: it can't be taken back. */
  told: boolean;
  stopWatching: () => void;
}
let kept: KeptTap | undefined;
/** The second tap of a quick double one doesn't take the first back. */
const counts = pressGuard();

/** The briefing on show, by room, match and seat; none outside one. */
const briefingNow = () =>
  state?.phase === "briefing" && myId
    ? `${state.code}:${state.matchId ?? ""}:${myId}`
    : undefined;

export const readyState = (held: boolean): ReadyState =>
  state?.instructionsReady.includes(myId)
    ? "sent"
    : kept
      ? "kept"
      : held
        ? "loading"
        : "ready";

/** Somebody else still has to say ready, so the fight waits for them too.
 *  (Bots and bosses are ready from the start: the server says so.) */
export const othersNotReady = () =>
  !!state?.players.some(
    (p) => p.id !== myId && !p.out && !state!.instructionsReady.includes(p.id),
  );

/** The kept tap goes: its briefing is over, or the connection is lost. */
export function dropKeptReady() {
  kept?.stopWatching();
  kept = undefined;
}

function keepReady() {
  const briefing = briefingNow();
  if (!briefing) return;
  kept = {
    briefing,
    told: false,
    stopWatching: onStateChange(() => {
      if (briefingNow() !== briefing || state?.instructionsReady.includes(myId))
        dropKeptReady();
    }),
  };
}

/**
 * Each time a briefing is drawn: a kept tap is told to the room once nothing
 * holds the button any more. `held`: the arena still loads (or, in the
 * Reveal, its cards still turn over).
 */
export function tellKeptReady(held: boolean) {
  const mine = kept;
  if (!mine || mine.told || held) return;
  mine.told = true;
  void sayReady().then((taken) => {
    // Not taken: the button can be pressed again.
    if (!taken && kept === mine) dropKeptReady();
  });
}

/** The ready button is pressed: told now, or kept (or taken back) while held. */
export function pressReady(held: boolean) {
  if (!held) {
    if (kept) tellKeptReady(false);
    else void sayReady();
    return;
  }
  if (kept?.told || !counts()) return;
  if (kept) dropKeptReady();
  else keepReady();
}
