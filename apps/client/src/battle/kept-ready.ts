/**
 * "I'm ready" tapped before this device has everything the fight needs: the
 * tap is kept here, on this device, and told to the room once, when all of it
 * is in (press-ready.ts). Until then the room, and everyone in it, sees a
 * player who is not ready. Only what is kept lives here: this file is loaded
 * early, for a lost connection to clear it.
 */
import { myId, onStateChange, state } from "../app/app-state";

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
export const keptTap = (): Readonly<KeptTap> | undefined => kept;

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

export function keepReady() {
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

/** The kept tap is on its way to the room. */
export function markKeptTold() {
  if (kept) kept.told = true;
}
