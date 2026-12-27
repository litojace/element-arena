// What happens to a boss itself, read from the fight: it takes a hit, loses
// its footing, starts a new chapter, or is beaten.
import type { Fighter, Snapshot } from "@arena/shared";
import { keeperHolding } from "../../story/keeper-phase";
import { clamp, smooth } from "./motion";

export type MomentKind = "chapter" | "hurt" | "stagger" | "beaten";
export interface Moment {
  kind: MomentKind;
  age: number;
  landed: number;
  /** Where it stood (its middle). */
  x: number;
  y: number;
  seed: number;
  /** How long ago it gave way to its fall or its next hit, if it did (s). */
  cut?: number;
}
/** What gives way to its fall, or to its next hit, is let go of over this long (s). */
const LETS_GO = 0.3;
/** How much of it is still to be seen (1 to 0). */
export const lasting = (m: Moment) =>
  m.cut === undefined ? 1 : 1 - smooth(m.cut / LETS_GO);
/** By this age a new chapter was seen: it may give way to an attack (s). */
const CHAPTER_SEEN = 0.9;
/** Hits come many a second: one in this long shows (s). */
const HURT_EVERY = 0.45;

export class Moments {
  private all: Moment[] = [];
  private seen?: { phase: number; hp: number; staggered: boolean };
  private raid = -1;
  private last = -1;
  private hurtAt = -Infinity;
  private count = 0;

  /** This frame's moments, given how long each kind is seen. */
  follow(
    state: Snapshot,
    boss: Fighter,
    clock: number,
    life: Record<MomentKind, number>,
  ): readonly Moment[] {
    const r = state.raid!,
      // (A story's Keeper is never beaten down: its phase is won.)
      fallen = r.result === "victory" && !keeperHolding(r),
      now = {
        phase: r.phase,
        hp: fallen ? 0 : Math.max(0, boss.hp),
        staggered: r.staggerUntil > state.time,
      };
    if (r.seed !== this.raid) {
      this.raid = r.seed;
      this.all = [];
      this.seen = undefined;
      this.hurtAt = -Infinity;
    }
    const step =
      state.phase === "paused" || this.last < 0
        ? 0
        : clamp(clock - this.last, 0, 0.1);
    this.last = clock;
    // Never ahead of the fight, whose clock stops for good once it is won.
    for (const m of this.all) {
      if (m.cut !== undefined) m.cut += step;
      m.age =
        state.phase === "finished"
          ? m.age + step
          : Math.max(
              m.age,
              Math.min(m.age + step, state.time - m.landed + 0.1),
            );
    }
    // Nothing of a new chapter hangs before the boss's face as it strikes.
    const strikes = r.warnings?.some(
      (w) => w.at >= state.time && w.at - state.time <= LETS_GO,
    );
    if (strikes)
      for (const m of this.all)
        if (m.kind === "chapter" && m.age >= CHAPTER_SEEN) m.cut ??= 0;
    const was = this.seen ?? now;
    this.seen = now;
    for (const kind of this.happened(was, now, state)) {
      // Its fall is seen alone.
      if (kind === "beaten") for (const m of this.all) m.cut ??= 0;
      this.all.push({
        kind,
        age: 0,
        landed: state.time,
        x: boss.x,
        y: boss.y,
        seed: 900 + ++this.count * 31,
      });
    }
    this.all = this.all.filter((m) => m.age <= life[m.kind] && lasting(m) > 0);
    return this.all;
  }
  private happened(
    was: NonNullable<Moments["seen"]>,
    now: NonNullable<Moments["seen"]>,
    state: Snapshot,
  ): MomentKind[] {
    if (!now.hp) return was.hp ? ["beaten"] : [];
    const kinds: MomentKind[] = [];
    if (now.phase > was.phase) kinds.push("chapter");
    if (now.staggered && !was.staggered) kinds.push("stagger");
    if (
      now.hp < was.hp &&
      state.phase === "playing" &&
      state.time - this.hurtAt >= HURT_EVERY
    ) {
      this.hurtAt = state.time;
      kinds.push("hurt");
    }
    return kinds;
  }
}
