/**
 * Lumiwick's Ember Rain, as things: a coal that falls on each warned circle
 * with its tail behind it, and the burn it leaves, with small flames that die
 * down. Where and how big only; raid-emberwing-terrace-rig.ts places the
 * pictures (ember-art.ts). The circle itself, its size and its time, is the
 * warning's (raid-emberwing-art.ts).
 */

/** How long a coal is seen falling before it lands (seconds). */
export const EMBER_FALL = 0.5;
/** How long its burn stays on the floor. */
export const MARK_LIFE = 2.6;
/** How high up it is first seen. */
const HEIGHT = 460;
const TAU = Math.PI * 2;

interface EmberWarning {
  id: number;
  kind: string;
  x: number;
  y: number;
  radius: number;
  at: number;
}
const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** The same number for the same ember, 0 to 1. */
const hash = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

/** The coal in the air over its circle, or nothing before and after its fall. */
export function fallingEmber(w: EmberWarning, now: number) {
  const u = 1 - (w.at - now) / EMBER_FALL;
  if (u < -1e-9 || u > 1 + 1e-9) return undefined;
  const side = 110 + hash(w.id) * 70;
  // Already falling when it comes into sight, and speeding up.
  const speed = HEIGHT * (0.5 + u);
  return {
    x: w.x + side * (1 - u),
    y: w.y - HEIGHT * (1 - 0.5 * u - 0.5 * u * u),
    /** Its tail's lean from straight up: back along its path. */
    turn: Math.atan2(side, speed),
    alpha: clamp(u / 0.2),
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
 * server once it hits, so each is remembered from the first time it is seen.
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
    if (!marks.has(w.id))
      marks.set(w.id, {
        x: w.x,
        y: w.y,
        radius: w.radius,
        at: w.at,
        seed: w.id,
      });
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
        d = l.radius * (0.16 + 0.4 * hash(l.seed * 3 + i));
      return {
        x: l.x + Math.cos(a) * d,
        y: l.y + Math.sin(a) * d * 0.8,
        s: burn * (0.45 + 0.3 * hash(l.seed * 5 + i)),
        seed: l.seed + i * 1.7,
      };
    }),
  };
}
