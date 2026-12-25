// Things in the fight that are gone from one frame to the next (a bubble
// that popped, a whirlpool that stopped): each is kept a moment to show how
// it went.
import type { Snapshot } from "@arena/shared";
import { clamp } from "./motion";

export interface Thing {
  /** What makes it itself, like "bubble-12". */
  key: string;
  kind: string;
  x: number;
  y: number;
  radius: number;
}
export interface Gone extends Thing {
  age: number;
  seed: number;
}

export class Vanished {
  private there = new Map<string, Thing>();
  private gone: Gone[] = [];
  private raid = -1;
  private last = -1;
  private count = 0;

  /** Those gone within `life` seconds, given the ones that are there now. */
  follow(
    state: Snapshot,
    now: readonly Thing[],
    clock: number,
    life: number,
  ): readonly Gone[] {
    const seed = state.raid!.seed;
    if (seed !== this.raid) {
      this.raid = seed;
      this.there.clear();
      this.gone = [];
    }
    const step =
      state.phase === "paused" || this.last < 0
        ? 0
        : clamp(clock - this.last, 0, 0.1);
    this.last = clock;
    for (const g of this.gone) g.age += step;
    this.gone = this.gone.filter((g) => g.age < life);
    const next = new Map(now.map((t) => [t.key, t]));
    for (const [key, t] of this.there)
      if (!next.has(key))
        this.gone.push({ ...t, age: 0, seed: 500 + ++this.count * 23 });
    this.there = next;
    return this.gone;
  }
}
