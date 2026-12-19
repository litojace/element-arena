/**
 * The party rule for the champions beside the player in a story stage
 * (docs/story/04-systems.md, section 3a; agreed by the lead, 18 Dec), as
 * numbers every room that seats an ally reads. A stage is won by the
 * person playing it; the allies are company who help and can't be lost:
 *
 * - The foes' health, rhythm and self-revive count people, not bodies:
 *   allies never make the fight harder (the room's own code).
 * - The foes pick an ally about a third as often as the player.
 * - An ally at 0 health sits dizzy, then stands up; it never needs a
 *   revive and never ends a round or the stage. A dizzy spell is a "down"
 *   for the star goals ("nobody goes down, allies included").
 * - An ally's damage is scaled down, so the player is the one who wins it.
 *
 * Starting points, measured with the balance scripts before a chapter
 * ships (CLAUDE.md, "Balancing champions"); change them here, never in a
 * room.
 */
import type { StoryBotLevel } from "./types.js";

export const STORY_ALLY = {
  /** How often a foe picks an ally, against the player (1). */
  targetWeight: 1 / 3,
  /** Seconds an ally sits dizzy at 0 health before it stands up. */
  dizzySeconds: 6,
  /** The share of its health an ally stands up with. */
  standsAt: 0.5,
  /** The share of its damage an ally deals. */
  damage: 0.5,
  /** The bot level an ally plays at, on every stage and its Encore. */
  level: "hard" as StoryBotLevel,
} as const;
