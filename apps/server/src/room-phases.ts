import {
  pickClashes,
  type Fighter,
  type Phase,
} from "../../../packages/shared/src/index.js";
import type { Arena } from "./simulation.js";

/*
 * A room's transitions, one function each (docs/code-health-plan.md,
 * section 4 and step S4). The server's handlers, its tick and a seat's
 * expiry call these rather than writing the phase and resetting fields
 * themselves, so "what happens on the way back to the pick" is in one
 * place. Each keeps today's behaviour exactly; room-lifetimes.ts says which
 * fields each one resets, and tests/unit/room-phases.test.ts checks them.
 *
 * Not here yet: the phase changes inside the simulation itself
 * (Arena.start(), endRound(), forfeit(), the tick, raid.ts, spire.ts).
 * They still write `phase` directly.
 */

/** The one place server.ts writes a room's phase. */
export function setPhase(a: Arena, to: Phase) {
  a.phase = to;
}

/** A seat dropped mid-match: the room waits for it. */
export function pause(a: Arena) {
  a.previousPhase = a.phase;
  setPhase(a, "paused");
}

/** Everyone still in the match is back: carry on where it paused. */
export function resume(a: Arena) {
  if (a.phase === "paused" && a.players.every((p) => p.out || p.connected))
    setPhase(a, a.previousPhase);
}

/** A match starts (or a rematch, or a bot match straight away). */
export function startMatch(a: Arena) {
  a.start();
}

/**
 * The match just ended. How it ended decides who is ready for a rematch,
 * and the two differ on purpose today (plan section 8, decision 2):
 * - `"played"` (the tick saw it end): bots are ready, people are not;
 * - `"forfeit"` (a seat expired and the other side won): nobody is.
 * Unifying them is a separate change, with its own test and reason.
 */
export function onFinished(a: Arena, how: "played" | "forfeit") {
  if (how === "played") for (const p of a.players) p.ready = a.bots.has(p.id);
  else for (const p of a.players) p.ready = false;
}

/** A seat left for good and `winnerId`'s side takes the match. */
export function forfeitMatch(a: Arena, winnerId: string) {
  a.forfeit(winnerId);
  onFinished(a, "forfeit");
}

/**
 * Finished → lobby (the `lobby` handler): everyone gets the fighter they
 * picked again, seats nobody holds any more go, and every seat chooses
 * again (a new pick: no lock, no browse, not ready, not out).
 */
export function enterLobby(a: Arena, seated: (p: Fighter) => boolean) {
  setPhase(a, "lobby");
  a.restoreChosen();
  a.players = a.players.filter(seated);
  // A new pick: every seat chooses again. The last match's lock
  // stayed on and the pick room showed you Locked with your old
  // fighter, every other tile dead (owner, 10 Dec 2026).
  for (const p of a.players) {
    p.ready = false;
    p.out = false;
    p.locked = undefined;
    p.browse = undefined;
  }
  a.lockOrder.clear();
}

/** A seat locks its pick: in order, so a 2v2 clash knows who was first. */
export function lockPick(a: Arena, p: Fighter) {
  p.locked = true;
  p.browse = undefined;
  a.lockOrder.set(p.id, ++a.lockSerial);
}

/** After a team change: teammates on the same fighter, the later lock gives way. */
export function unlockClashes(a: Arena) {
  for (const p of pickClashes(
    a.mode,
    a.players,
    (o) => a.teamOf(o),
    (o) => a.lockOrder.get(o.id) ?? 0,
  )) {
    p.locked = false;
    p.ready = false;
    a.lockOrder.delete(p.id);
  }
}
