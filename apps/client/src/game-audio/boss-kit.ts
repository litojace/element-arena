import type { RaidAttack } from "../../../../packages/shared/src/raid";
import type { SoundPart, SoundSheet } from "../skill-audio/kit";

/**
 * What a raid boss sounds like (docs/audio/game-sounds.md, "Raids: each
 * boss"): a part for each thing it does, played on the raid's own state
 * (raid-tracker.ts), never on a timer.
 */

/**
 * A warning lasts as long as its wind-up, so its end is the blow. Several
 * clips: wind-ups of different lengths; the one nearest in length plays, a
 * little faster or slower to fit.
 */
export type WarningPart = Pick<SoundPart, "clips" | "db">;

export interface BossAttackSounds {
  warning?: WarningPart;
  /** It lands. "nth": a chain's first, second, third. */
  hit?: SoundPart;
  /** The boss runs once the warning ends: held until it stops. */
  run?: SoundPart;
}
/** What a boss does besides its attacks. */
export type BossMoment =
  /** One of its pillars breaks. */
  | "pillar"
  /** The floor starts closing in. */
  | "ring"
  /** Its next chapter. */
  | "chapter"
  | "beaten";
/** What it leaves on the court or on a raider (raid-props.ts). */
export type BossProp =
  /** A lullaby's ring leaves. */
  | "ring"
  /** One of its bubbles pops. */
  | "pop"
  /** A dream starts, a right step in it, and it is lost. */
  | "dream"
  | "dream-step"
  | "nightmare"
  /** You are marked + or −, and the mark is settled: only you hear it. */
  | "plus"
  | "minus"
  | "settled"
  /** A twin falls, is about to get up (3, 2, 1), and is up. */
  | "twin-falls"
  | "twin-clock"
  | "twin-up";

export interface BossSounds {
  sheet: SoundSheet;
  attacks: Partial<Record<RaidAttack, BossAttackSounds>>;
  moments: Partial<Record<BossMoment, SoundPart>>;
  props?: Partial<Record<BossProp, SoundPart>>;
  /**
   * So far only what a Spire captain borrows from it is recorded: its own
   * raid keeps its old cues.
   */
  captainOnly?: true;
}
