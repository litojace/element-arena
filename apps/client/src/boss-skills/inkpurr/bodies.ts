// Inkpurr's bodies, the real one and its copies, from frame to frame: when it
// splits and where the ink goes, and which copies burst. They are all drawn
// alike: nothing here tells the real one apart before the fight does.
import { bossAnchors } from "../../boss-anchors/boss-anchors";
import type { Fx } from "../../fx-engine";
import { splitPaths } from "../../raid-inkpurr-fx";
import { clamp } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { SORTS } from "./ink";

export interface Body {
  /** 0 is the real one. */
  id: number;
  x: number;
  y: number;
  /** A story copy that comes and goes by itself: how much of it shows. */
  fade?: number;
}
/** A copy that faded to less than this was gone by itself: it doesn't pop. */
export const POPS_OVER = 0.4;
export interface Popped extends Body {
  age: number;
  /** Because the real one was found. */
  found: boolean;
  seed: number;
}
/** How long a split, or a burst copy, is kept (s). */
const KEPT = 2;

export class Bodies {
  now: Body[] = [];
  split?: { age: number; paths: ReturnType<typeof splitPaths>; from: Body[] };
  popped: Popped[] = [];
  /** The real one's place when it was found. */
  found?: { x: number; y: number; age: number };
  private exposed = false;
  private raid = -1;
  private last = -1;
  private count = 0;

  follow({ state, boss }: Stage, clock: number) {
    const r = state.raid!,
      now: Body[] = [
        { id: 0, x: boss.x, y: boss.y },
        ...(r.decoys ?? []).map(({ id, x, y, fade }) => ({
          id,
          x,
          y,
          fade,
        })),
      ],
      exposed = r.exposedUntil > state.time;
    if (r.seed !== this.raid) {
      this.raid = r.seed;
      this.now = now;
      this.exposed = exposed;
      this.split = this.found = undefined;
      this.popped = [];
    }
    const step =
      state.phase === "paused" || this.last < 0
        ? 0
        : clamp(clock - this.last, 0, 0.1);
    this.last = clock;
    for (const it of [this.split, this.found, ...this.popped])
      if (it) it.age += step;
    if (this.split && this.split.age > KEPT) this.split = undefined;
    if (this.found && this.found.age > KEPT) this.found = undefined;
    this.popped = this.popped.filter((p) => p.age < KEPT);
    if (state.phase === "playing") {
      const had = new Set(this.now.map((b) => b.id)),
        has = new Set(now.map((b) => b.id)),
        fresh = now.some((b) => b.fade === undefined && !had.has(b.id)),
        found = exposed && !this.exposed;
      if (fresh)
        this.split = {
          age: 0,
          paths: splitPaths(this.now, now),
          from: this.now,
        };
      else
        for (const b of this.now)
          if (!has.has(b.id) && (b.fade ?? 1) > POPS_OVER)
            this.popped.push({
              ...b,
              age: 0,
              found,
              seed: 300 + ++this.count * 17,
            });
      if (found) this.found = { x: boss.x, y: boss.y, age: 0 };
    }
    this.exposed = exposed;
    this.now = now;
    return this;
  }
}
const all = new WeakMap<Fx, Bodies>();
export function bodiesOf(fx: Fx) {
  let mine = all.get(fx);
  if (!mine) all.set(fx, (mine = new Bodies()));
  return mine;
}
/** The gem on a body's brow, where a curse floats out of it, the copies' as the real one's. */
export function gemOf({ fx }: Stage, { id, x, y }: Body) {
  return (
    bossAnchors(fx.scene, "gloomshade", `shade-${id}`)?.gem ?? { x, y: y - 25 }
  );
}
/** Just behind or before a body standing at `y`, whichever body it is. */
export const behind = (stage: Stage, y: number) =>
    stage.fx.depthAt(y + SORTS) - 2e-6,
  before = (stage: Stage, y: number) => stage.fx.depthAt(y + SORTS) + 2e-6;
