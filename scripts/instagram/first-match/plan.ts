/** The post "Your first match in 5 swipes": its duel and its five moments. */
import { RULES } from "../../../packages/shared/src/index";
import type { BotLevel } from "../../../apps/server/src/bot";

export const TICKS_A_SECOND = RULES.tick;
export const OUT =
  process.env.FIRST_MATCH_OUT ??
  `instagram-clips/first-match/${process.env.FIRST_MATCH_DUEL ?? "shadopus"}`;

type Duel = {
  us: string;
  foe: string;
  seed: number;
  level: BotLevel;
  /** The tick of each of the post's five moments. */
  at: Record<"hit" | "dodge" | "orb" | "ult" | "win", number>;
};
/**
 * Found by search.ts among 18,360 whole duels between Normal bots, nobody's
 * health touched. FIRST_MATCH_DUEL picks another than Shadopus's.
 */
const DUELS: Record<string, Duel> = {
  // 2-2, then: dodged with 4% health left, won with 34%.
  sunbara: {
    us: "sunbara",
    foe: "lumoth",
    seed: 1209011,
    level: "normal",
    at: { hit: 9931, dodge: 11227, orb: 11376, ult: 11439, win: 11630 },
  },
  shadopus: {
    us: "shadopus",
    foe: "voltkit",
    seed: 1256001,
    level: "normal",
    // The hit shown is a later one than search.ts's first: with the health
    // from the orb, both fighters clear of each other.
    at: { dodge: 2769, orb: 2819, hit: 2988, ult: 3108, win: 3185 },
  },
  astrabun: {
    us: "astrabun",
    foe: "lumoth",
    seed: 1226046,
    level: "normal",
    at: { hit: 2034, dodge: 2189, orb: 2347, ult: 2473, win: 2534 },
  },
};
const chosen = process.env.FIRST_MATCH_DUEL ?? "shadopus";
export const DUEL = DUELS[chosen];
export const MOMENTS = DUEL.at;
/** How many ticks around each moment are pictured. */
/** The result card comes a while after the win. */
export const AFTER_WIN = 140;
export const AROUND = {
  before: 12,
  after: 60,
  every: Number(process.env.EVERY ?? 1),
};
