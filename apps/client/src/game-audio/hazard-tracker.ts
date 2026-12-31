import {
  hazardIn,
  layoutOf,
  shiftingRisesIn,
  shiftingUp,
  type CourtLayout,
  type Rect,
  type Snapshot,
} from "../../../../packages/shared/src/index";
import { courtClock } from "../battle/court-clock";
import type { HazardId } from "./court-sounds";

/**
 * What a court is about to do, read off its clock as its drawing reads it
 * (battle/scene-draw.ts): a hazard's warning begins, the block sinks. The
 * strikes are the server's events (battle-sounds.ts).
 */

/** Where a hazard is: a circle, or a strip. */
export type Area = { x: number; y: number; radius: number } | Rect;
export type HazardCue =
  /** Its telegraph begins; it goes off in `left` seconds. */
  | { what: "warning"; hazard: HazardId; left: number; area: Area }
  | { what: "sinks"; area: Rect };

/** Snapshots further apart than this are not one moment after another (s). */
const JUMP = 0.5;

export class HazardTracker {
  private last = -1;

  reset() {
    this.last = -1;
  }
  observe(next: Snapshot): HazardCue[] {
    const was = this.last,
      now = courtClock(next);
    this.last = now;
    if (was < 0 || now <= was || now - was > JUMP) return [];
    const court = layoutOf(next);
    return [...warnings(court, was, now), ...block(court, was, now)];
  }
}

/** `warn` seconds before it goes off was between `was` and `now`. */
const begins = (warn: number, before: number, left: number) =>
  left <= warn && before > warn;

const warnings = (court: CourtLayout, was: number, now: number) =>
  court.hazards.flatMap((h): HazardCue[] => {
    const left = hazardIn(h, now);
    if (h.kind === "ice" || !begins(h.warn, hazardIn(h, was), left)) return [];
    return [{ what: "warning", hazard: h.kind, left, area: h.rect ?? h }];
  });

function block(court: CourtLayout, was: number, now: number): HazardCue[] {
  const { shifting } = court;
  if (!shifting) return [];
  const area = shifting.rect,
    up = shiftingUp(court, now);
  if (shiftingUp(court, was)) return up ? [] : [{ what: "sinks", area }];
  const left = shiftingRisesIn(court, now);
  return !up && begins(shifting.warn, shiftingRisesIn(court, was), left)
    ? [{ what: "warning", hazard: "wall", left, area }]
    : [];
}
