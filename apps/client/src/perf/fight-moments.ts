/**
 * What was going on in the fight when a frame came late, for the match
 * report (battle-perf.ts). The owner felt "a light jerking" when casting
 * and when being hit, not when just moving (22 Dec 2026), and one share of
 * slow frames for the whole match can't show that: here the frames near
 * your own skills, near hits on you and near neither are counted apart,
 * with the seconds of each, so their rates compare.
 */
import {
  CHARACTERS,
  type GameEvent,
} from "../../../../packages/shared/src/index";

/** A frame this soon after a moment belongs to it (ms). */
export const MOMENT_MS = 250;
export type FightMoment = "skill" | "hit";
export type NearMoment = FightMoment | "neither";
/** Seconds of live play, and how many frames in them missed 30 fps. */
export interface MomentShare {
  seconds: number;
  slow: number;
}
export type MomentShares = Record<NearMoment, MomentShare>;

const BASICS = new Set(Object.values(CHARACTERS).map((c) => c.basic.id));
/** Your skill going off or landing: both draw, sound and shake. */
const SKILL_EVENTS = new Set<GameEvent["kind"]>([
  "cast",
  "beam",
  "burst",
  "impact",
  "hit",
]);

/**
 * The moment an event is for `me`: a hit on you, or your own skill going off
 * or landing. Basics are left out (held down, they would cover the whole
 * fight), and so is damage with no ability (a burn ticking).
 */
export function fightMoment(
  event: Pick<GameEvent, "kind" | "abilityId" | "owner" | "source" | "target">,
  me: string | undefined,
): FightMoment | undefined {
  if (!me || !event.abilityId) return undefined;
  if (event.kind === "hit" && event.target === me) return "hit";
  const mine = event.kind === "hit" ? event.source : event.owner;
  return mine === me &&
    SKILL_EVENTS.has(event.kind) &&
    !BASICS.has(event.abilityId)
    ? "skill"
    : undefined;
}

const none = () => ({ ms: 0, slow: 0 });
export class FightMoments {
  private last = { skill: -Infinity, hit: -Infinity };
  private totals = { skill: none(), hit: none(), neither: none() };
  private seen = false;
  mark(moment: FightMoment, now: number) {
    this.last[moment] = now;
    this.seen = true;
  }
  /**
   * Count a frame that began at `from`, and say what it was near. Near both,
   * it was the hit: that is the one you did not choose.
   */
  frame(from: number, ms: number, slow: boolean): NearMoment {
    const near =
      from - this.last.hit <= MOMENT_MS
        ? "hit"
        : from - this.last.skill <= MOMENT_MS
          ? "skill"
          : "neither";
    const total = this.totals[near];
    total.ms += ms;
    if (slow) total.slow++;
    return near;
  }
  /** Undefined for a match with neither a skill nor a hit on you. */
  report(): MomentShares | undefined {
    if (!this.seen) return undefined;
    const share = ({ ms, slow }: { ms: number; slow: number }) => ({
      seconds: Math.round(ms / 100) / 10,
      slow,
    });
    const { skill, hit, neither } = this.totals;
    return { skill: share(skill), hit: share(hit), neither: share(neither) };
  }
  reset() {
    this.last = { skill: -Infinity, hit: -Infinity };
    this.totals = { skill: none(), hit: none(), neither: none() };
    this.seen = false;
  }
}
