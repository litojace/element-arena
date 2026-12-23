import type { Follow } from "../fx-kits";

const keys = new WeakMap<Follow, number>();
let next = 0;
/**
 * A name for whoever casts, the same as long as they are in the match: for
 * what is held between frames (ultimate-fx/held.ts) by a draw that is told
 * where its caster is, but not who it is.
 */
export function casterKey(at: Follow | undefined): number {
  if (!at) return -1;
  const known = keys.get(at) ?? next++;
  keys.set(at, known);
  return known;
}
