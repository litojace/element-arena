import { MUTATOR_RULES } from "@arena/shared";
import { SPIRE_PARTY } from "../../../../packages/shared/src/spire";
import type { FighterVisual } from "../animation/pipeline";
import type { SkinLook } from "../creature-design";

/**
 * A fighter's size in a fight before any moment of it (the Giants mutator,
 * the Spire's elite captain), the scale its Mythic ring is painted at:
 * Mountain Wake's Giant comes and goes, and the picture scales with it.
 */
export function restingGiant(
  mutators: readonly string[] | undefined,
  elite: boolean | undefined,
) {
  return (
    (mutators?.includes("giants") ? MUTATOR_RULES.giants : 1) *
    (elite ? SPIRE_PARTY.eliteScale : 1)
  );
}

/** One fighter whose ring may need painting ahead. */
export interface RingWearer {
  rig: Pick<FighterVisual, "warmRings"> | undefined;
  look: SkinLook | null | undefined;
  /** The scale its rig is drawn at (rig units to world). */
  sc: number;
}

/**
 * Paints ahead each fighter's Mythic back ring pictures (FighterRig
 * warmRings), sharing `budgetMs` between them: the loading screen waits
 * for it (battle-renderer.ts matchWarm), so nothing is painted mid-fight
 * (docs/match-preload.md). False while any is left, or while a fighter's
 * rig is not made yet.
 */
export function paintRingsAhead(wearers: RingWearer[], budgetMs: number) {
  const start = performance.now();
  let done = true;
  for (const w of wearers) {
    if ((w.look?.stage ?? 1) < 3) continue;
    if (!w.rig) {
      done = false;
      continue;
    }
    const left = Math.max(0, budgetMs - (performance.now() - start));
    if (w.rig.warmRings && !w.rig.warmRings(w.look, w.sc, left)) done = false;
  }
  return done;
}
