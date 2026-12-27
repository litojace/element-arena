// A boss's attacks as a table: what each kind draws while it warns, and once
// it has landed.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { BossCast } from "../../boss-performance";
import { clearsAt, goneBy } from "./aftermath";
import { play, playWarning, STILL, type Still } from "./calm";
import type { Landing, Landings } from "./landings";
import type { Stage } from "./stage";

export interface Attack {
  /** How long what it leaves is seen (s). */
  life: number;
  /** The moments of it that Reduce motion holds. */
  still?: Still;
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
  for (const w of stage.state.raid!.warnings) {
    // Another body's (the twins); or landing now, still listed: its strike
    // has the floor, never both.
    if (w.casterId && w.casterId !== stage.boss.id) continue;
    if (w.at <= stage.state.time) continue;
    const attack = attacks[w.kind];
    if (attack?.warning)
      playWarning(
        stage,
        w,
        attack.still?.warning ?? STILL.warning,
        attack.warning,
        attack.still?.joins,
      );
  }
  for (const hit of landings.follow(
    stage.state,
    casts,
    clock,
    (kind) => attacks[kind]?.life,
  )) {
    const { life, still, hit: draw } = attacks[hit.cast.kind]!,
      // A held picture waits for its boss; one that moves shows it coming.
      from = (stage.calm && still?.from?.(hit.cast)) || 0,
      ends = stage.calm
        ? Math.min(life, goneBy(clearsAt(hit, stage.state)))
        : life;
    play(
      stage,
      from ? { ...hit, age: hit.age - from } : hit,
      ends - from,
      still?.hit ?? STILL.hit,
      draw,
      still,
    );
  }
}
