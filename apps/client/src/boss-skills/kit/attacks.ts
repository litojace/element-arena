// A boss's attacks as a table: what each kind draws while it warns, and once
// it has landed.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { BossCast } from "../../boss-performance";
import type { Landing, Landings } from "./landings";
import type { Stage } from "./stage";

export interface Attack {
  /** How long what it leaves is seen (s). */
  life: number;
  warning?: (stage: Stage, w: RaidWarning) => void;
  hit: (stage: Stage, hit: Landing) => void;
}
export type Attacks = Partial<Record<BossCast["kind"], Attack>>;

export function drawAttacks(
  stage: Stage,
  attacks: Attacks,
  landings: Landings,
  casts: readonly BossCast[],
  clock: number,
) {
  for (const w of stage.state.raid!.warnings)
    attacks[w.kind]?.warning?.(stage, w);
  for (const hit of landings.follow(
    stage.state,
    casts,
    clock,
    (kind) => attacks[kind]?.life,
  ))
    attacks[hit.cast.kind]!.hit(stage, hit);
}
