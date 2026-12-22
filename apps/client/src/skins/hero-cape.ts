import { redesignOf } from "../champion-redesign/registry";
import type { Kit } from "./modern-designs";

/**
 * A hero's cape in profile. Today a strip of it hangs in front of the chest,
 * as in the front view; on a redesigned body it falls down the back.
 */
type Body = Pick<Kit, "id" | "side" | "C" | "T" | "B" | "W">;

/** The cape's outline, or null where today's strips are drawn. */
export function capeInProfile({ id, side, C, T, B, W }: Body) {
  if (!side || !redesignOf(id)) return null;
  const x = (out: number) => (C - side * (W + out)).toFixed(1);
  return `M${x(-34)} ${T + 2}Q${x(-10)} ${T - 6} ${x(-2)} ${T + 8}Q${x(9)} ${B - 16} ${x(12)} ${B + 5}Q${x(-4)} ${B + 9} ${x(-20)} ${B + 7}Z`;
}

/** Its hem, for what is sewn along it: where it starts and ends, how low. */
export function capeHem({ id, side, C, B, W }: Body) {
  if (!side || !redesignOf(id)) return null;
  const ends = [C - side * (W - 20), C - side * (W + 11)];
  return { from: Math.min(...ends), to: Math.max(...ends), y: B + 1 };
}
