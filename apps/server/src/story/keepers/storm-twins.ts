/**
 * Chapter 7's Keeper stage, the Storm Twins (docs/story/chapter-7.md on
 * claude/story-design, section 8): their phase, "One Beat"
 * (storm-twins-beat.ts), and Coilemur's and Voltkit's teamwork before it
 * (storm-twins-allies.ts).
 */
import type { StoryKeeper } from "./keeper.js";
import { stormTwinsAllies } from "./storm-twins-allies.js";
import { oneBeat } from "./storm-twins-beat.js";

/** Chapter 7's Keeper stage (keepers.ts). */
export const STORM_TWINS_KEEPER: StoryKeeper = {
  phase: oneBeat,
  hint: stormTwinsAllies,
};
