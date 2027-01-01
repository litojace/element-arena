import { chips } from "../../fx-bits/crystal";
import type { Fx } from "../../fx-engine";
import { PRISM, crystalTones } from "../../ultimate-fx/crystal";
import type { Pt } from "../../ultimate-fx/solids";

/** Her crystal's tones, tinged by the `i`-th of the colours it splits. */
export const facetTones = (color: number, i: number) =>
  crystalTones(color, PRISM[((i % 3) + 3) % 3]);

/**
 * Her crystal broken at `at`, `t` seconds ago: splinters of all three
 * colours that drop `under` px to the floor, bounce once and lie.
 */
export function splinters(
  fx: Fx,
  at: Pt,
  under: number,
  each: number,
  power: number,
  size: number,
  t: number,
  life: number,
  seed: number,
  color: number,
  toward?: { way: number; wide: number },
) {
  for (let i = 0; i < 3; i++)
    chips(
      (y, aloft) => fx.stand(y, aloft),
      at,
      under,
      each,
      power,
      size,
      t,
      life,
      seed + i * 17,
      facetTones(color, i),
      toward,
    );
}
