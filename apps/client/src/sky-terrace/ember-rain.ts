/**
 * Lumiwick's Ember Rain, as things: a coal that falls on each warned circle
 * with its tail behind it, and the burn it leaves, with small flames that die
 * down. Where and how big only; raid-emberwing-terrace-rig.ts places the
 * pictures (ember-art.ts). The circle itself, its size and its time, is the
 * warning's (raid-emberwing-art.ts).
 */

/** How long its burn stays on the floor. */
export const MARK_LIFE = 2.6;
/** How high over its circle it is first seen, and where it lets go: over the
 * name plate of whoever stands there, which it then crosses quickly. */
const SEEN = 148;
const LET_GO = 134;
/** How long the drop takes (seconds), or this share of a short warning. */
const DROP = 0.42;
const DROP_SHARE = 0.45;
/** A warning's length when it doesn't say when it started. */
const WARNED = 1.5;
/** How far to its side it is first seen. */
const SIDE = 16;
const TAU = Math.PI * 2;

interface EmberWarning {
  id: number;
  kind: string;
  x: number;
  y: number;
  radius: number;
  startedAt?: number;
  at: number;
}
const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** The same number for the same ember, 0 to 1. */
const hash = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * The coal over its circle, from the moment it is warned until it lands: it
 * sinks slowly on the hot air, then drops. Nothing before and after.
 */
export function fallingEmber(w: EmberWarning, now: number) {
  const start = w.startedAt ?? w.at - WARNED,
    left = w.at - now;
  if (now < start - 1e-9 || left < -1e-9) return undefined;
  const drop = Math.min(DROP, (w.at - start) * DROP_SHARE),
    sunk = clamp((now - start) / Math.max(1e-6, w.at - start - drop)),
    /** How far into its drop: 0 while it sinks, 1 on the floor. */
    u = clamp(1 - left / drop);
  // It lets go at the speed it was sinking, then speeds up.
  const height =
    u > 0
      ? LET_GO * (1 - 0.2 * u - 0.8 * u * u)
      : SEEN + (LET_GO - SEEN) * sunk;
  const side = (hash(w.id) < 0.5 ? -1 : 1) * SIDE * (height / SEEN);
  return {
    x: w.x + side,
    y: w.y - height,
    /** Its tail's lean from straight up: back along its path. */
    turn: Math.atan2(side, height || 1),
    /** How long its tail streams, of the tail's picture. */
    tail: 0.34 + 0.66 * clamp(u * 1.6),
    /** Nearer as it comes down. */
    size: 0.95 + 0.2 * u,
    alpha: clamp((now - start) / 0.1),
  };
}

/** An ember that has landed, or will at `at`. */
export interface Landing {
  x: number;
  y: number;
  radius: number;
  at: number;
  seed: number;
}
/**
 * Keep the landings in step with the warnings: a warning is dropped by the
 * server once it hits, so each is remembered as it was last seen.
 * One that goes before its time never fell; an old mark, or one from a
 * fight before this clock, is forgotten.
 */
export function keepLandings(
  marks: Map<number, Landing>,
  warnings: readonly EmberWarning[],
  now: number,
) {
  const warned = new Set<number>();
  for (const w of warnings) {
    if (w.kind !== "ember-rain") continue;
    warned.add(w.id);
    const { id: seed, x, y, radius, at } = w;
    marks.set(w.id, { x, y, radius, at, seed });
  }
  for (const [id, m] of marks) {
    // Snapshots are 1/20 s apart: gone that close to its time is a hit.
    const calledOff = !warned.has(id) && now < m.at - 0.06;
    if (calledOff || now > m.at + MARK_LIFE) marks.delete(id);
  }
}

const FLAMES = 4;
/** What a landing shows now: its soot, its heat, and the flames on it. */
export function emberMark(l: Landing, now: number) {
  const age = now - l.at;
  if (age < 0 || age > MARK_LIFE) return undefined;
  const rise = clamp(age / 0.1),
    burn = rise * clamp(1 - (age - 0.1) / 0.9);
  return {
    alpha: clamp((MARK_LIFE - age) / 0.8),
    heat: burn,
    flames: Array.from({ length: FLAMES }, (_, i) => {
      const a = ((i + hash(l.seed + i) * 0.7) / FLAMES) * TAU,
        d = l.radius * (0.12 + 0.3 * hash(l.seed * 3 + i));
      return {
        x: l.x + Math.cos(a) * d,
        y: l.y + Math.sin(a) * d * 0.8,
        s: burn * (0.45 + 0.3 * hash(l.seed * 5 + i)),
        seed: l.seed + i * 1.7,
      };
    }),
  };
}
