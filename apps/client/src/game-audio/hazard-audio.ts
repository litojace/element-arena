import type { Snapshot } from "@arena/shared";
import { heardAt } from "../battle-sounds";
import type { CourtSoundId } from "./court-sounds";
import type { GameAudio } from "./game-audio";
import { HazardTracker, type Area, type HazardCue } from "./hazard-tracker";

/**
 * A court's hazards before they strike. You hear a warning only where you
 * could still be caught: a court full of ticking would warn of nothing.
 */

/**
 * This close to a hazard, a step takes you in (px): a warning every 12 s or
 * so in a duel. At 300 it was every 6, and ticked like a background.
 */
const REACH = 120;
/** At that edge a warning is this much of what it is inside the hazard. */
const FARTHEST = 0.5;
/** Two burners that light together are one warning (s). */
const TOGETHER = 0.3;

export class HazardAudio {
  private tracker = new HazardTracker();

  constructor(private game: GameAudio) {}

  observe(next: Snapshot, me: string | null | undefined) {
    const cues = this.tracker.observe(next);
    if (!cues.length) return;
    const ear = next.players.find((p) => p.id === me && p.hp > 0);
    if (!ear) return;
    // The nearest of two that begin together is the one heard.
    const near = cues
      .map((cue) => ({ cue, far: distance(cue.area, ear) }))
      .filter(({ far }) => far < REACH)
      .sort((a, b) => a.far - b.far);
    for (const { cue, far } of near) this.play(cue, far, ear);
  }
  /** Out of the match. */
  quiet() {
    this.tracker.reset();
  }
  private play(cue: HazardCue, far: number, ear: { x: number; y: number }) {
    const warns = cue.what === "warning";
    const part: CourtSoundId = warns ? `${cue.hazard}-warn` : "wall-sinks";
    this.game.play(
      { sheet: "courts", part },
      {
        key: `court:${part}`,
        gap: TOGETHER,
        // You are standing in it: it must be heard.
        priority: warns && far === 0 ? 3 : 2,
        pan: heardAt(middle(cue.area), ear).pan,
        volume: 1 - (1 - FARTHEST) * (far / REACH),
        fit: warns ? cue.left : undefined,
      },
    );
  }
}

const middle = (area: Area) =>
  "radius" in area ? area : { x: area.x + area.w / 2, y: area.y + area.h / 2 };
/** How far outside a hazard this is (0: in it). */
function distance(area: Area, { x, y }: { x: number; y: number }) {
  if ("radius" in area)
    return Math.max(0, Math.hypot(x - area.x, y - area.y) - area.radius);
  return Math.hypot(
    Math.max(area.x - x, 0, x - area.x - area.w),
    Math.max(area.y - y, 0, y - area.y - area.h),
  );
}
