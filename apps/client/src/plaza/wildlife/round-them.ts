/**
 * Who is round the Plaza's small animals, and how close: the questions the
 * ducks, the koi, the birds, the butterflies and the dragonflies all ask.
 */
import type { Person } from "../animals/mind";
import type { Pt } from "../plaza-scene-types";

/** Somebody this fast is running at them or by them (px/s). */
export const RUNS = 120;
/** The middle of somebody's body, over their feet (px). */
const MIDDLE = 30;

export const gap = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
/** Somebody's body on the screen: what flies must keep off it. */
export const bodyOf = (p: Pt): Pt => ({ x: p.x, y: p.y - MIDDLE });
/** Half as wide as they are drawn, and how high up with their name (px). */
const DRAWN = { half: 32, high: 98 };
/** They stand before something at `at`, `half` px either side of it: a player
 *  would not see it there. */
export const hides = (who: Pt, at: Pt, half: number) =>
  at.y < who.y &&
  at.y > who.y - DRAWN.high &&
  Math.abs(at.x - who.x) < DRAWN.half + half;

/** The nearest of them who passes, within `far` px. */
export function nearestOf<T extends Pt>(
  at: Pt,
  them: readonly T[],
  far: number,
  passes: (one: T) => boolean = () => true,
): T | null {
  let best: T | null = null;
  for (const one of them) {
    const d = gap(one, at);
    if (d < far && passes(one)) {
      far = d;
      best = one;
    }
  }
  return best;
}

/** From `a` toward `b`, at most `most` px. */
export function toward(a: Pt, b: Pt, most: number): Pt {
  const d = gap(a, b);
  return d <= most
    ? b
    : { x: a.x + ((b.x - a.x) / d) * most, y: a.y + ((b.y - a.y) / d) * most };
}

/** Somebody it has gone to see, and for how long. */
export interface Visit {
  who: Person;
  /** Seconds left of it. */
  left: number;
}
/** It is over: its time is up, or they walk on or have left the Plaza. */
export const visitOver = (v: Visit, people: readonly Person[]) =>
  v.left <= 0 || v.who.still === 0 || !people.includes(v.who);
