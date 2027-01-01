/**
 * What a chapter writes for its Keeper stage (docs/story/04-systems.md,
 * section 3a), beside the raid the game already has: the story phase that
 * ends the fight, and, if it has them, the cues and the allies' teamwork
 * before it. Each part is made for one fight, for the player and the
 * allies seated in it, so it may keep that fight's state in its closure.
 */
import type {
  RaidStoryCues,
  RaidStoryHint,
  RaidStoryPhase,
} from "../../raid-story.js";

/** Who is in the fight, and at which setting. */
export interface KeeperSeats {
  /** The player's fighter id. */
  playerId: string;
  /** The allies' fighter ids, in the stage's order. */
  allies: readonly string[];
  /** The stage's Encore: its phase plays its harder setting. */
  encore: boolean;
}

export interface StoryKeeper {
  /** The phase that starts at the boss's last sliver of health and ends the fight. */
  phase: (seats: KeeperSeats) => RaidStoryPhase;
  /** Who attacks go after and what is said, before the phase. */
  cues?: (seats: KeeperSeats) => RaidStoryCues;
  /** The allies' teamwork before the phase. */
  hint?: (seats: KeeperSeats) => RaidStoryHint;
  /**
   * The boss's health against its solo raid's, on the trail and in the
   * Encore, when this Keeper's own measured numbers differ from
   * STORY_KEEPER's (packages/shared/src/story/allies.ts).
   */
  health?: { trail: number; encore: number };
  /**
   * The boss's hits against its raid's, on the trail and in the Encore, the
   * phase's own hits included (both 1 when left out). An Encore that hits
   * harder than the trail says so on its card (`story.encore.<stage id>`).
   */
  damage?: { trail: number; encore: number };
}
