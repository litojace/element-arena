/** The post "Your first match in 5 swipes": its duel and its five moments. */
import { RULES } from "../../../packages/shared/src/index";
import type { BotLevel } from "../../../apps/server/src/bot";

export const TICKS_A_SECOND = RULES.tick;
export const OUT = process.env.FIRST_MATCH_OUT ?? "instagram-clips/first-match";

/**
 * Found by search.ts among 7,650 whole duels between Normal bots, nobody's
 * health touched: 2-2, then this round, won with 6% health left.
 */
export const DUEL = {
  us: "coilemur",
  foe: "mystowl",
  seed: 108616,
  level: "normal" as BotLevel,
};
/** The ticks search.ts found, and how many around each are pictured. */
export const MOMENTS = {
  hit: 3122,
  dodge: 3262,
  orb: 3312,
  ult: 3528,
  win: 3634,
};
export const AROUND = { before: 6, after: 45, every: 3 };
