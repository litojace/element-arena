import type { CharacterId } from "@arena/shared";
import type { HeldBy, MovedBy } from "./held";

/**
 * What a skill sounds like, in the parts it really has
 * (docs/audio/skill-sounds.md, "Sounds in parts"). A part plays on the
 * game's own events and state (skill-tracker.ts), never on a timer.
 */

/** A sound that plays once. */
export interface SoundPart {
  /** Clips of the champion's sheet; one is picked each time. */
  clips: readonly string[];
  /**
   * How loud: its loudest 50 ms through a phone's range (dBFS, before the
   * effects bus), as docs/audio/skill-sounds.md measures. The clip's own
   * loudness is in its sheet, so no gain is fitted by hand.
   */
  db: number;
  /**
   * "any" (the usual): one at random, never the same twice running.
   * "nth": the first, second, third time in one use (a seed's stage, the
   * strikes of a chain).
   */
  pick?: "any" | "nth";
  /**
   * Its own player hears it and nobody else: the screen hides it from them,
   * or it is the feel of a hit you land.
   */
  yoursOnly?: true;
}

/** When a skill sounds again after its cast. */
export type ShotTrigger =
  /** A zone of it strikes: a landing, a bolt, a pulse. */
  | "tick"
  /** It hurts somebody. */
  | "hit"
  /** It goes off (a `burst` event: a seed springing, a swap). */
  | "burst"
  /** A seedling reaches its next stage. */
  | "grow"
  /** A curtain burns up a rival's shot. */
  | "eat"
  /** A shot of it lands: on somebody, on a wall, at the end of its range. */
  | "land"
  /** A boomerang turns round. */
  | "turn"
  /** Its caster is hit while it is held (Facet Guard, Wing Cloak). */
  | "guard"
  /** Its caster bounces off a wall (Shell Ricochet). */
  | "bounce"
  /** What it left standing shoots (Haunted Lantern). */
  | "fire";

/** A loop held for as long as the skill lasts. */
export interface SoundBed {
  /** A looping clip of the champion's sheet. */
  clip: string;
  db: number;
  /**
   * What it lasts as long as: the skill's zones, the caster's own move, or
   * something the skill holds (held.ts).
   */
  while: "zone" | MovedBy | HeldBy;
  /** Fades in and out over these (s); the fade out ends with the skill. */
  rise: number;
  fall: number;
  /** As a part's. */
  yoursOnly?: true;
}

export interface SkillKit {
  /** The press of a skill that winds up first. */
  windUp?: SoundPart;
  /** The cast: the press itself, or the end of the wind-up. */
  cast: SoundPart;
  shots?: Partial<Record<ShotTrigger, SoundPart>>;
  bed?: SoundBed;
  /** As it ends by itself; not when it is cut short. */
  end?: SoundPart;
}

/** One clip in a champion's sheet (made by scripts/sounds/bake-skills.py). */
export interface Clip {
  /** Where it starts in the file, and how long it lasts (s). */
  at: number;
  length: number;
  /** Its loudest 50 ms through a phone's range, as recorded (dBFS). */
  db: number;
  /** A bed: it repeats seamlessly from `at` to `at + length`. */
  loop?: true;
}
/** A champion's clips, all in one recording. */
export interface SoundSheet {
  url: string;
  clips: Readonly<Record<string, Clip>>;
}

/** A champion's recorded sounds: its sheet, and each ability's parts. */
export interface ChampionSounds {
  champion: CharacterId;
  sheet: SoundSheet;
  skills: Readonly<Record<string, SkillKit>>;
}
