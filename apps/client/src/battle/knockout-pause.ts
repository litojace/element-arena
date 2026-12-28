import type { Snapshot } from "../../../../packages/shared/src/index";
import { onStateChange, state } from "../app/app-state";
import { keeperEnding } from "../story/keeper-phase";

/**
 * A round or a match that ends on a knockout stays on the court for a
 * moment: the break's or the results' screen comes in KNOCKOUT_PAUSE_MS
 * later (docs/knockout-pause.md). The server ends the round in the
 * knockout's own tick, so the screen used to cover the knockout itself.
 *
 * Presentation only, on this device: the server's clock runs on, so the
 * time to pick a rite shows about a second less. The same for everybody in
 * the match, watchers included. Time running out, a forfeit, a disconnect,
 * a story stage, a raid and the Spire keep their timing, but for a story
 * Keeper whose phase has a last moment to see (keeper-view.ts, `ending`).
 */
export const KNOCKOUT_PAUSE_MS = 1100;
/** The screen's fade in (match-sheet.css, `rites-in`): no pick counts until it is over. */
export const RITE_GUARD_MS = 250;
/** On body from the knockout until the next round or the room: the touch controls step aside. */
const FALLEN_MARK = "knockout-end";
/** A knockout older than this (s) when play is first seen to end was missed: nothing to show. */
const FRESH_SECONDS = 0.5;

const ENDED: ReadonlySet<Snapshot["phase"]> = new Set([
  "intermission",
  "finished",
]);
const keyOf = (s: Snapshot) => `${s.code}:${s.round}:${s.phase}`;

/** Did play end between these two snapshots because a fighter was knocked out? */
export function endedByKnockout(
  previous: Snapshot | undefined,
  next: Snapshot | undefined,
) {
  if (!previous || !next || previous.code !== next.code) return false;
  if (previous.phase !== "playing" || !ENDED.has(next.phase)) return false;
  if (next.practice || next.raid || next.story) return false;
  const seen = previous.events.reduce((id, e) => Math.max(id, e.id), 0);
  const knockout = next.events.some(
    (e) =>
      e.id > seen && e.ko && next.time - (e.at ?? next.time) < FRESH_SECONDS,
  );
  if (!knockout) return false;
  // A rule won, or the time: more than one side still stands.
  const sides = new Set(
    next.players
      .filter((p) => p.hp > 0 && !p.out)
      .map((p) => (next.mode === "teams" ? p.team : p.id)),
  );
  return sides.size <= 1;
}

/** How long the court stays once play ends between these two (ms); 0: not at all. */
export function endingPause(
  previous: Snapshot | undefined,
  next: Snapshot | undefined,
) {
  if (endedByKnockout(previous, next)) return KNOCKOUT_PAUSE_MS;
  return previous?.phase === "playing" &&
    next?.phase === "finished" &&
    previous.code === next.code
    ? keeperEnding(next.raid)
    : 0;
}

/** The pause under way or just over: for one room, round and phase. */
let pause: { key: string; until: number } | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;

/** Is the screen after this knockout still waiting? */
export function knockoutPaused(now = performance.now()) {
  return !!pause && !!state && pause.key === keyOf(state) && now < pause.until;
}

/**
 * May a press that began at `pressedAt` pick a rite? Not one that began
 * before the cards had come in: a finger still fighting is not a choice.
 */
export function riteChoiceOpen(pressedAt = performance.now()) {
  if (!pause || !state || pause.key !== keyOf(state)) return true;
  return pressedAt >= pause.until + RITE_GUARD_MS;
}

function follow(
  previous: Snapshot | undefined,
  next: Snapshot | undefined,
  redraw: () => void,
) {
  const stays = endingPause(previous, next);
  if (next && stays) {
    clearTimeout(timer);
    pause = {
      key: keyOf(next),
      until: performance.now() + stays,
    };
    document.body.classList.add(FALLEN_MARK);
    // A finished match may send no more snapshots: bring its results in.
    timer = setTimeout(() => {
      // A timer may run a hair early by the clock knockoutPaused reads.
      if (pause) pause.until = Math.min(pause.until, performance.now());
      redraw();
    }, stays);
    return;
  }
  if (!pause || (next && pause.key === keyOf(next))) return;
  // Another phase, round or room (a forfeit during the pause too).
  clearTimeout(timer);
  pause = undefined;
  document.body.classList.remove(FALLEN_MARK);
}

/** Follow every snapshot; `redraw` draws the battle again when the wait is over. */
export function bindKnockoutPause(redraw: () => void) {
  let previous = state;
  return onStateChange((next) => {
    follow(previous, next, redraw);
    previous = next;
  });
}
