/**
 * When time stands still on this device (docs/onboarding.md, "The stop in
 * time"). The server's room decides; this says it a moment sooner: the press
 * that starts time again is felt at once, and a hold of the player's (the
 * skip question, the orbs' facts, Settings, a turned phone) stops the picture before the
 * server has heard of it. No DOM, no battle: the input gate, the snapshots
 * and the guide all ask `timeStopped()`.
 */
import { state } from "../app/app-state";

/** Why this device holds time, beyond the step's own stop. */
export type HoldReason = "ask" | "facts" | "menu" | "away" | "loading";

/** How long a press may go unanswered before time stops again (ms). */
export const PRESS_ANSWER_MS = 1500;

const holds = new Set<HoldReason>();
let released: { step: number; at: number } | undefined;

export function setHold(reason: HoldReason, on: boolean) {
  if (on) holds.add(reason);
  else holds.delete(reason);
}
export const holding = (reason?: HoldReason) =>
  reason ? holds.has(reason) : holds.size > 0;

/** The awaited press went out: time runs here while the server hears it. */
export function releaseStep(step: number, now = performance.now()) {
  released = { step, at: now };
}
/** A new room, or none: nothing is held and nothing was pressed. */
export function resetClock() {
  holds.clear();
  released = undefined;
}

export function timeStopped(now = performance.now()): boolean {
  const lesson = state?.training;
  if (!lesson || state?.phase !== "playing") return false;
  if (holds.size || lesson.held) return true;
  if (!lesson.waiting) return false;
  return !(
    released?.step === lesson.step && now - released.at < PRESS_ANSWER_MS
  );
}
