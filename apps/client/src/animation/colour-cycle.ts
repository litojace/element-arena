/**
 * Colour cycles that blend: a light or ring that steps through a list of
 * colours holds each, then blends into the next, rather than swapping in
 * one frame (owner, 16 Dec: blinks fade). tests/unit/colour-cycle.test.ts.
 */
import { smoothstep } from "./fade-curves";

/** `a` and `b` (0xRRGGBB) mixed: k = 0 is a, 1 is b. */
export function mixColour(a: number, b: number, k: number): number {
  const ch = (shift: number) => {
    const x = (a >> shift) & 0xff,
      y = (b >> shift) & 0xff;
    return Math.round(x + (y - x) * k) << shift;
  };
  return ch(16) | ch(8) | ch(0);
}

/**
 * The colour at `t` (in steps: 1 = one colour further along) of a cycle
 * through `colours`. Each colour holds, then blends into the next over the
 * last `blend` of its step.
 */
export function cycleColour(
  colours: readonly number[],
  t: number,
  blend = 0.4,
): number {
  const n = colours.length;
  const i = Math.floor(t),
    k = smoothstep(1 - blend, 1, t - i);
  return mixColour(
    colours[((i % n) + n) % n],
    colours[(((i + 1) % n) + n) % n],
    k,
  );
}
