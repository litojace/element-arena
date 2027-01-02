/** Chapter 4's Keeper stage (keepers.ts): its allies' teamwork and its phase, "Its Dream". */
import type { StoryKeeper } from "./keeper.js";
import { snoozakuAllies } from "./snoozaku-allies.js";
import { itsDream } from "./snoozaku-dream.js";

export const SNOOZAKU: StoryKeeper = {
  phase: itsDream,
  hint: ({ playerId, allies }) => snoozakuAllies(playerId, allies),
  // Measured on 22 Dec 2026, a bot in the player's seat (the whole roster
  // in turn). Reading its dreams right wins this raid, and bots always do:
  // Easy to Hard win nearly every game even at x3.6, so its length decides
  // (the design: three to four minutes). At x2.6 a Normal bot takes 164 s
  // (Easy 178 s), and a person reads slower.
  health: { trail: 2.6, encore: 3.5 },
  // In the Encore health alone beat nobody (Easy won 54 of 54), so its hits
  // take more: the human-like bot wins 70% of 2,592, in 339 s (health is on
  // top of a raid for two: change that raid, measure here). Any harder, and
  // the tail at its last step of rage would take a full-health fighter down
  // in one hit (tests/unit/story-its-dream.test.ts).
  damage: { trail: 1, encore: 1.9 },
};
