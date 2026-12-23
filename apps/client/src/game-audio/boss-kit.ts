import type { RaidAttack } from "../../../../packages/shared/src/raid";
import type { SoundPart, SoundSheet } from "../skill-audio/kit";

/**
 * What a raid boss sounds like (docs/audio/game-sounds.md, "Raids: each
 * boss"): a part for each thing it does, played on the raid's own state
 * (raid-tracker.ts), never on a timer.
 */

/** What a boss warns of: an attack, or a twin's overload after its charge. */
export type BossAttack = RaidAttack | "overload";

/**
 * A warning lasts as long as its wind-up, so its end is the blow. Several
 * clips: wind-ups of different lengths; the one nearest in length plays, a
 * little faster or slower to fit.
 */
export type WarningPart = Pick<SoundPart, "clips" | "db">;

export interface BossAttackSounds {
  warning?: WarningPart;
  /**
   * It lies on somebody for longer than its warning (5 s and more): this
   * says so at once, and the warning counts its last seconds.
   */
  begins?: SoundPart;
  /** Only the raiders it is meant for hear the warning. */
  own?: true;
  /** It lands. "nth": a chain's first, second, third. */
  hit?: SoundPart;
  /** Of a long chain's blows, only each second one sounds, say (2). */
  every?: number;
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
  | "twin-up"
  /** A raider sealed in a bubble: hurry (three times), and popped free. */
  | "hurry"
  | "freed"
  /** An island goes under; the flood drains away. */
  | "sinks"
  | "ebb"
  /** The dark tiles change places; a lantern is lit again. */
  | "flip"
  | "relit"
  /** The curse takes you over: only you hear it. */
  | "haunted"
  /** A copy of the boss was hit and pops. */
  | "copy-pops"
  /** The light reaches one more, and breaks the shield. */
  | "link"
  | "shield"
  /** A mirror is turned; or they turn back by themselves. */
  | "turn"
  | "scramble"
  /** A raider is handed the light, and their dark prism is gone. */
  | "cleansed"
  /** Both twins are discharged in time. */
  | "discharged"
  /** The boss takes off; a brazier catches, and burns out. */
  | "takeoff"
  | "lit"
  | "burnt-out";
/** `gap`: not again within this long (s), for what can flicker. */
export type PropPart = SoundPart & { gap?: number };

export interface BossSounds {
  sheet: SoundSheet;
  attacks: Partial<Record<BossAttack, BossAttackSounds>>;
  moments: Partial<Record<BossMoment, SoundPart>>;
  props?: Partial<Record<BossProp, PropPart>>;
  /**
   * It hides among copies the screen draws all alike: what it does is heard
   * from the middle, never from its own side.
   */
  hides?: true;
}
