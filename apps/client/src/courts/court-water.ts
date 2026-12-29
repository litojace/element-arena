/**
 * Moving water on a court: soft swells that rise and sink over the painted,
 * still water, under everything a fight draws (docs/water.md, "On a
 * court"). A court says where its water is and how it is painted
 * (pond-swell.ts); battle/court-water.ts shows it.
 */
import type { Hazard } from "@arena/shared";
import type { Ctx } from "./types";

/** One swell: a painted frame that rises and sinks. */
export interface Swell {
  /** Which of the picture's frames it is. */
  frame: number;
  /** Its middle, world px. */
  x: number;
  y: number;
  /** Seconds from one rise to the next, and how far into them it starts. */
  every: number;
  from: number;
  /** Seconds it is out each time. */
  lasts: number;
  /** Its opacity at its highest. */
  strong: number;
  /** The hazard it lies in: it has sunk before that warns. */
  pool: Hazard;
}

/** A court's water: one picture of equal frames, painted behind the loading
 * screen at one pixel for one world px, and its swells. */
export interface CourtWater {
  frame: { w: number; h: number };
  frames: number;
  columns: number;
  /** Paint frame `i`, from its own top left corner. */
  paint(c: Ctx, i: number): void;
  swells: Swell[];
}

/** Frame `i`'s top left corner in the picture. */
export const swellFrameAt = ({ frame, columns }: CourtWater, i: number) => ({
  x: (i % columns) * frame.w,
  y: Math.floor(i / columns) * frame.h,
});
export const waterPictureSize = ({ frame, frames, columns }: CourtWater) => ({
  width: columns * frame.w,
  height: Math.ceil(frames / columns) * frame.h,
});

/** How much of a swell is up at `time` (0..1): it comes and goes with a fade. */
export function swellAt(s: Swell, time: number) {
  const since = (((time - s.from) % s.every) + s.every) % s.every;
  if (since >= s.lasts) return 0;
  return Math.sin((Math.PI * since) / s.lasts) ** 2;
}

/** Seconds water takes to sink before its hazard warns, or to come back. */
export const SINK_SECONDS = 0.6;
/** Room left between the water gone and the warning's first frame. */
const SINK_EARLY = 0.15;
/** Seconds from going off to its burst's last trace (battle/scene-events.ts). */
const BURST_SECONDS = 0.6;
/** Whether the water in a hazard lies still: it warns, soon will, or bursts.
 * `next` is the seconds until it goes off. */
export const hushed = (pool: Hazard, next: number) =>
  next <= pool.warn + SINK_SECONDS + SINK_EARLY ||
  next > pool.period - BURST_SECONDS;
