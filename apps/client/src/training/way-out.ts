/**
 * The way out of the ice on this device (the training's `dash` step,
 * docs/onboarding.md): which way the player holds while time stands still,
 * and what a dash that would stay in the ice comes to. The first is told
 * again (the stick, then the dash); after that the dash goes the way shown,
 * so nobody is ever stuck. No DOM: the input gate and the guide ask here.
 */
import {
  leadsOut,
  wayMove,
  wayOf,
  type WayOut,
} from "../../../../packages/shared/src/training";

interface Move {
  dx: number;
  dy: number;
}
/** Presses this soon after the reminder are the same hurried tap (ms). */
export const REMINDER_MS = 700;
/** The thumb that let go this lately still means its way (ms): a quick
 *  player lifts both at once. */
export const LATELY_MS = 150;
/** A dash the lesson steers is steered this long: until the ice has gone
 *  off, or the stick still pushed would walk it back in (ms). */
export const CARRY_MS = 450;

const STILL: Move = { dx: 0, dy: 0 };
let held: Move = STILL;
/** The last way held that led out, and when it was first seen gone. */
let lately: { move: Move; goneAt?: number } | undefined;
let remindedAt: number | undefined;
let carried: { move: Move; until: number } | undefined;

/** With every input while time stands still for the dash. */
export function holdMove(out: WayOut, move: Move, now = performance.now()) {
  held = move;
  if (leadsOut(out, move)) lately = { move };
  // (From the first input without it: a slow phone samples far apart.)
  else if (lately) lately.goneAt ??= now;
}
/** The way held now, if it leads out. */
export const heldWayOut = (out: WayOut): number | undefined =>
  leadsOut(out, held) ? wayOf(held) : undefined;
export const reminded = () => remindedAt !== undefined;

/** The dash was pressed: the move it goes out with, the player's own or the
 *  way shown; undefined when the player is to be told once more first. */
export function dashMove(
  out: WayOut,
  move: Move,
  now = performance.now(),
): Move | undefined {
  if (leadsOut(out, move)) return move;
  if (lately && now - (lately.goneAt ?? now) < LATELY_MS) return lately.move;
  remindedAt ??= now;
  if (now - remindedAt < REMINDER_MS) return undefined;
  return wayMove(out.dir);
}
/** Out it goes: along `move`, whatever the stick does meanwhile. */
export const carry = (move: Move, now = performance.now()) =>
  void (carried = { move, until: now + CARRY_MS });
/** Where an input pushes: along with the dash while it is steered. */
export const steered = (own: Move, now = performance.now()): Move =>
  carried && now < carried.until ? carried.move : own;

/** A new room, or none. */
export function resetWayOut() {
  held = STILL;
  lately = remindedAt = carried = undefined;
}
