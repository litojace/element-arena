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
  // Measured on 22 Dec 2026, a bot in the player's seat (the whole roster in
  // turn, 36 games each, scripts/balance/story-stages.ts). Bots answer
  // Polarity right and win nearly always, so its length decides (the design:
  // three to four minutes): at x2.1 a Normal bot wins 94% in 197 s, Easy 100%
  // in 205 s, a human-like one 100% in 173 s; the Encore at x1.7, a
  // human-like one 94% in 247 s.
  health: { trail: 2.1, encore: 1.7 },
  // The Encore is made harder by its hits instead, to 55 to 70% for a
  // human-like bot: 94% won at x1, 82% at x1.25 (72 games each), 76% at x1.4
  // (144), 65% at x1.45 and 55% at x1.5 (216 each).
  damage: { trail: 1, encore: 1.45 },
};
