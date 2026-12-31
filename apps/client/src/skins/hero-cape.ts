import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { Kit } from "./modern-designs";

/**
 * A hero's cape in profile. Today a strip of it hangs in front of the chest,
 * as in the front view; on a redesigned body it falls down the back.
 */
type Body = Pick<Kit, "id" | "side" | "C" | "T" | "B" | "W">;

/** How far past its garment, at the hem, what it hangs over reaches: Duskveil's robe trails. */
const FLARE: Partial<Record<CharacterId, number>> = { duskveil: 24 };

/** The cape's outline, or null where today's strips are drawn. */
export function capeInProfile({ id, side, C, T, B, W }: Body) {
  if (!side || !redesignOf(id)) return null;
  const flare = FLARE[id] ?? 0;
  const x = (out: number, share = 0) =>
    (C - side * (W + out + flare * share)).toFixed(1);
  return `M${x(-34)} ${T + 2}Q${x(-10, 0.4)} ${T - 6} ${x(-2, 0.5)} ${T + 8}Q${x(9, 0.8)} ${B - 16} ${x(12, 1)} ${B + 5}Q${x(-4, 1)} ${B + 9} ${x(-20, 1)} ${B + 7}Z`;
}

/** Its hem, for what is sewn along it: where it starts and ends, how low. */
export function capeHem({ id, side, C, B, W }: Body) {
  if (!side || !redesignOf(id)) return null;
  const flare = FLARE[id] ?? 0;
  const ends = [C - side * (W + flare - 20), C - side * (W + flare + 11)];
  return { from: Math.min(...ends), to: Math.max(...ends), y: B + 1 };
}
