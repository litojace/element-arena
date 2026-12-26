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

/**
 * The Keeper stage's own numbers (04-systems.md, section 3a, points 1 and
 * 5): the Keeper's health against its solo raid's, on the trail and in the
 * Encore, and the Encore's party of people.
 *
 * Measured on chapter 1's Keeper (scripts/balance/story-stages.ts, 54 games
 * a level, a bot in the player's seat; 19 Dec). The design asked for a fight
 * of three to four minutes; the lead's rule: the most health at which a
 * Normal bot still wins at least 65% and an Easy bot 45%, a fight of two
 * minutes or more preferred, and an Encore the human-like bot wins about
 * 50–75% of the time.
 *
 * | Health | Easy | Normal | Human | Hard | Normal's win time |
 * | ×1     | 80%  | 94%    | 93%   | 98%  | 81 s              |
 * | ×1.4   | 70%  | 87%    | 89%   | 85%  | 106 s             |
 * | ×1.7   | 67%  | 81%    | 87%   | 76%  | 131 s             |
 * | ×2.0   | 57%  | 61%    | 72%   | 69%  | 152 s             |
 *
 * Measured again without the raid's random trait and Gilded boss, which a
 * Keeper on the trail no longer rolls (22 Dec, ×1.7, 108 games a level): Easy
 * 62%, Normal 78% (140 s a win), Human 84%, Hard 81%.
 *
 * So ×1.7 on the trail. The Encore at the same ×1.7 was won 41% by the
 * human-like bot (35% Hard), under the range; at ×1, 59% (Hard 52%).
 */
export const STORY_KEEPER = {
  health: 1.7,
  encoreHealth: 1,
  encorePeople: 2,
} as const;
