import { RANK_TIERS } from "./accounts.js";
import { ACHIEVEMENT_TITLES } from "./achievements/titles.js";
import { CHARACTERS, FIGHTER_IDS } from "./index.js";
import {
  COSMETIC_TIERS,
  tierRank,
  type CosmeticTier,
} from "./cosmetic-tier.js";
import { FINALE_TITLE, LEVEL_MILESTONES } from "./journey.js";
import { PLAZA_FISH_TITLES } from "./plaza-fish-titles.js";
import { RAID_REWARDS, type RaidRule } from "./raid.js";
import { RAID_BOSSES } from "./raid-roster.js";
import { TWICE_MYTHIC_TITLE } from "./shop.js";
import { FOUNDER_PACK } from "./founder-pack.js";
import { PARTY_WIN_REWARDS } from "./party-wins.js";
import { KINDNESS_RANKS } from "./rankings/kindness.js";
import { SPIRE_REWARDS } from "./spire.js";
import { SPIRE_WEEKLY_PRIZES } from "./spire-weekly.js";
import { KEEPER_TITLES } from "./story/keeper-titles.js";

/**
 * How special a title is (owner, 27 Nov 2026: "the higher a title's rank,
 * the more special its effect"). A title is sent as its name and its colour
 * (the database's arena_titles), so the tier is worked out here from the
 * name, on the same five steps and names as cosmetics (cosmetic-tier.ts:
 * Common, Rare, Epic, Legendary, Mythical).
 *
 * Mythical is for the rarest and hardest only (owner, 28 Nov): the top of
 * a ladder that takes skill against players or the game's hardest fights,
 * never what time alone earns (levels, counted clears) or what luck hands
 * out (a Gilded boss, one raid in twenty). Those stop at Legendary.
 *
 * One table, filled by rule from the data that grants each title:
 *
 *  - Raid titles follow their goal: a first clear is Rare; 3 clears, a
 *    counted deed or a timed solo clear Epic; a solo clear without going
 *    down, a Gilded boss and 100 clears Legendary. (Timed solo clears were
 *    Legendary until the owner saw who holds what, 28 Nov: as many players
 *    held them as held first clears, and Legendary outnumbered Epic.)
 *  - Spire titles follow the floor: 5 and 10 Rare, 20 and 30 Epic, 40 to 60
 *    Legendary, the summit (70) Mythical.
 *  - Journey titles follow the level: 5 Common, from 10 Rare, from 50 Epic,
 *    from 75 Legendary. No level is Mythical.
 *  - Rank road titles follow the rating the tier starts at: under 1000
 *    Common, from 1000 Rare, from 1210 Epic, from 1450 Legendary, from 1600
 *    (Legend, the top) Mythical.
 *  - Titles whose goal is not in shared data (achievements, the ranks'
 *    first names, the Farm's) are named in
 *    NAMED_TITLE_TIERS: one line each.
 *
 * A title this table doesn't know (one an administrator made by hand) has
 * the tier the administrator chose for it (setStoredTitleTiers), Common
 * unless they chose another. A new title gets its tier by its
 * rule; tests/unit/title-tier.test.ts fails on one a migration adds that
 * has none.
 */
export type TitleTier = CosmeticTier;

/** Where a title comes from, for the table players and the owner read. */
export type TitleSource =
  | "raid"
  | "spire"
  | "journey"
  | "rank"
  | "plaza"
  | "achievement"
  | "mastery"
  | "legacy"
  | "supporter"
  | "story"
  | "party";

export interface TitleTierRow {
  name: string;
  tier: TitleTier;
  source: TitleSource;
  /** What earns it, in a few words. */
  goal: string;
  /** Given for a time only, or never again (a pack, an event): "Limited"
   *  beside its tier, and a wax seal at its ends. Its tier stays its own. */
  limited?: true;
}

const raidTier = (rule: RaidRule): TitleTier => {
  switch (rule.kind) {
    case "clears":
      return rule.n >= 10 ? "legendary" : rule.n >= 3 ? "epic" : "rare";
    case "total-clears":
    case "gilded":
    case "solo":
    case "flawless":
    case "feat":
      return "legendary";
    case "peril":
      return rule.n >= 3 ? "legendary" : "epic";
    case "speed":
    case "stat":
      return "epic";
  }
};
const spireTier = (floor: number): TitleTier =>
  floor >= 70
    ? "mythic"
    : floor >= 40
      ? "legendary"
      : floor >= 20
        ? "epic"
        : "rare";
const journeyTier = (level: number): TitleTier =>
  level >= 75
    ? "legendary"
    : level >= 50
      ? "epic"
      : level >= 10
        ? "rare"
        : "common";
const ratingTier = (rating: number): TitleTier =>
  rating >= 1600
    ? "mythic"
    : rating >= 1450
      ? "legendary"
      : rating >= 1210
        ? "epic"
        : rating >= 1000
          ? "rare"
          : "common";

/**
 * Titles the database grants whose goal is not in shared data: one line
 * each, [name, tier, source, goal].
 */
export const NAMED_TITLE_TIERS: readonly [
  string,
  TitleTier,
  TitleSource,
  string,
][] = [
  // Achievements (migration 004).
  ["First Victory", "common", "achievement", "Win a match"],
  ["Seasoned Brawler", "rare", "achievement", "Win 10 matches"],
  ["Arena Legend", "epic", "achievement", "Win 50 matches"],
  ["Flawless", "rare", "achievement", "Win without dropping a round"],
  ["Comeback Kid", "epic", "achievement", "Win after losing two rounds"],
  ["Combo Artist", "rare", "achievement", "5 signature combos in a match"],
  ["Dynamic Duo", "rare", "achievement", "Win 10 team matches"],
  ["Bot Breaker", "rare", "achievement", "Beat a Hard bot"],
  ["Sworn Rivals", "rare", "achievement", "10 matches against one player"],
  ["Elemental Master", "epic", "achievement", "Win with 8 different fighters"],
  // Honored 50 times after matches against players (migration 20261202130000).
  ["Good Sport", "rare", "achievement", "Honored 50 times after matches"],
  // Beat a rival: someone who had beaten you 3 times (migration 20261202150000).
  ["Rival Slayer", "rare", "achievement", "Beat a rival"],
  // First in a Weekend Cup (migration 20261204120000): a small field, Epic.
  ["Weekend Champion", "epic", "achievement", "Win a Weekend Cup"],
  // The ranks' first names (migration 006), by the rating each asked for.
  ["Newbie", "common", "legacy", "Old rank: under 950"],
  ["Pupil", "common", "legacy", "Old rank: 950"],
  ["Specialist", "rare", "legacy", "Old rank: 1000"],
  ["Expert", "rare", "legacy", "Old rank: 1075"],
  ["Candidate Master", "rare", "legacy", "Old rank: 1150"],
  ["Master", "epic", "legacy", "Old rank: 1225"],
  ["International Master", "epic", "legacy", "Old rank: 1300"],
  ["Grandmaster", "epic", "legacy", "Old rank: 1375"],
  ["International Grandmaster", "legendary", "legacy", "Old rank: 1450"],
  ["Legendary Grandmaster", "mythic", "legacy", "Old rank: 1550 and #1"],
  // The Farm (migrations 037 and 041; docs/removed-features.md).
  ["Green Thumb", "rare", "legacy", "Farm level 25"],
  ["Master Grower", "epic", "legacy", "Farm level 50"],
  ["Harvest Legend", "epic", "legacy", "Farm level 75"],
  ["Elemental Farmer", "legendary", "legacy", "Farm level 100"],
  ["Elemental Botanist", "epic", "legacy", "All 25 crops in the crop book"],
];

/** Every title the game grants, with its tier: the one table. */
export const TITLE_TIER_ROWS: readonly TitleTierRow[] = [
  ...RAID_REWARDS.filter((r) => r.slot === "title").map((r): TitleTierRow => ({
    name: r.name,
    tier: raidTier(r.rule),
    source: "raid",
    goal: r.goal,
  })),
  ...SPIRE_REWARDS.filter((r) => r.kind === "title").map((r): TitleTierRow => ({
    name: r.item,
    tier: spireTier(r.floor),
    source: "spire",
    goal: `Spire floor ${r.floor}`,
  })),
  // The Spire's weekly challenge: weeks of coming back, on Normal, so Epic.
  ...SPIRE_WEEKLY_PRIZES.filter((p) => p.kind === "title").map(
    (p): TitleTierRow => ({
      name: p.item,
      tier: "epic",
      source: "spire",
      goal: `${p.weeks} Spire weekly challenges`,
    }),
  ),
  ...LEVEL_MILESTONES.filter((m) => m.title).map((m): TitleTierRow => ({
    name: m.title as string,
    tier: journeyTier(m.level),
    source: "journey",
    goal: `Player level ${m.level}`,
  })),
  ...RANK_TIERS.map((t): TitleTierRow => ({
    name: t.name,
    tier: ratingTier(t.floors[0]),
    source: "rank",
    goal: t.floors[0] ? `Rank road: ${t.floors[0]} rating` : "Rank road",
  })),
  // The Fish book's milestones and feats, each with its own tier.
  ...PLAZA_FISH_TITLES.map((t): TitleTierRow => ({
    name: t.name,
    tier: t.tier,
    source: "plaza",
    goal: t.description,
  })),
  // Both Mythicals of one champion (migration 20261214120000): time earns
  // it, not skill or the hardest fights, so Legendary.
  {
    name: TWICE_MYTHIC_TITLE,
    tier: "legendary",
    source: "achievement",
    goal: "Own both Mythicals of one champion",
  },
  // The Founder pack (migration 20261215120000): bought, not earned in a
  // fight, so never Mythical; Legendary as the pack's exclusive.
  {
    name: FOUNDER_PACK.title,
    tier: "legendary",
    source: "supporter",
    goal: "Support the game with the Founder pack",
    limited: true,
  },
  // Story mode (docs/story-rewards.md): beating a chapter's Keeper once.
  ...Object.entries(KEEPER_TITLES).map(
    ([chapter, { title, keeper }]): TitleTierRow => ({
      name: title,
      tier: "rare",
      source: "story",
      goal: `Beat ${RAID_BOSSES[keeper].name}, chapter ${chapter.slice(1)}'s Keeper, in Story mode`,
    }),
  ),
  // Winning with friends (docs/party-wins.md): time and company earn them,
  // so none is Mythical.
  ...PARTY_WIN_REWARDS.flatMap((r): TitleTierRow[] =>
    r.kind === "title"
      ? [{ name: r.name, tier: r.tier, source: "party", goal: r.goal }]
      : [],
  ),
  // Honored by different people after matches (docs/rankings-2-0.md).
  ...KINDNESS_RANKS.flatMap((r): TitleTierRow[] =>
    r.title
      ? [
          {
            name: r.name,
            tier: r.tier,
            source: "achievement",
            goal: `Honored by ${r.at} different people after matches`,
          },
        ]
      : [],
  ),
  // The whole story, once: Legendary (docs/story-rewards.md).
  {
    name: FINALE_TITLE,
    tier: "legendary",
    source: "story",
    goal: "Finish the story",
  },
  // The achievements' own (docs/achievements-2-0.md).
  ...ACHIEVEMENT_TITLES.map((t): TitleTierRow => ({
    ...t,
    source: "achievement",
  })),
  // Fighter mastery's Crystal titles (migration 20261202093000): time
  // earns them, so Epic.
  ...FIGHTER_IDS.map((id): TitleTierRow => ({
    name: `${CHARACTERS[id].name} Master`,
    tier: "epic",
    source: "mastery",
    goal: `Crystal mastery with ${CHARACTERS[id].name} (60 matches)`,
  })),
  ...NAMED_TITLE_TIERS.map(([name, tier, source, goal]): TitleTierRow => ({
    name,
    tier,
    source,
    goal,
  })),
];

/**
 * Titles that got a new name, old name → new. The database renamed them for
 * everyone (112_lumiwick_names.sql); an old name can still come from a copy
 * saved before that, and is the same title: same tier, shown by its new name.
 */
const RENAMED_TITLES: Readonly<Record<string, string>> = {
  Wingbreaker: "Wicksnuffer",
  "Lone Phoenix": "Lone Wick",
};
/** A title's name today, by any name it has had. */
export const currentTitle = (name: string) =>
  Object.hasOwn(RENAMED_TITLES, name) ? RENAMED_TITLES[name] : name;

const BY_NAME = new Map(TITLE_TIER_ROWS.map((r) => [r.name, r.tier]));

/**
 * Titles an administrator made, with the tier they chose for each (the
 * database's arena_titles.tier, read through arena_title_tiers). Only for
 * titles this table doesn't know: the game's own keep their rule.
 */
let stored = new Map<string, TitleTier>();
/** Take the administrators' tiers ({ name: tier }); anything else in it is dropped. */
export function setStoredTitleTiers(tiers: unknown) {
  const next = new Map<string, TitleTier>();
  if (tiers && typeof tiers === "object")
    for (const [name, tier] of Object.entries(tiers))
      if ((COSMETIC_TIERS as string[]).includes(tier as string))
        next.set(name, tier as TitleTier);
  stored = next;
}

/** Whether the table knows this title (an admin's hand-made one it doesn't). */
export const titleKnown = (name: string) => BY_NAME.has(currentTitle(name));

/**
 * A title's tier, by its name: the table's for the game's own titles, the
 * administrator's choice for one they made, Common for none and for one
 * nobody gave a tier.
 */
export function titleTier(name: string | null | undefined): TitleTier {
  return (
    (name && (BY_NAME.get(currentTitle(name)) ?? stored.get(name))) || "common"
  );
}

const LIMITED = new Set(
  TITLE_TIER_ROWS.filter((r) => r.limited).map((r) => r.name),
);
/** Whether a title was only given for a time (TitleTierRow.limited). */
export const titleLimited = (name: string | null | undefined) =>
  !!name && LIMITED.has(currentTitle(name));

/**
 * A title with a look of its own on top of its tier: "supporter" for the
 * titles bought to support the game (the Founder pack's): the title's own
 * colour where its tier would paint gold, and a heart at each end for the
 * stars (title-tag.ts, plaza-title-art.ts). Read from the table's source.
 */
export type TitleLook = "supporter";
const LOOK_BY_NAME = new Map<string, TitleLook>(
  TITLE_TIER_ROWS.filter((r) => r.source === "supporter").map((r) => [
    r.name,
    "supporter",
  ]),
);
export const titleLook = (
  name: string | null | undefined,
): TitleLook | undefined => (name ? LOOK_BY_NAME.get(name) : undefined);
/**
 * A look's colour where no colour comes with the title (a preview before
 * it is owned, a reward card): the Founder colour (--founder), never the
 * UI gold every other title falls back to.
 */
export const TITLE_LOOK_COLORS: Record<TitleLook, string> = {
  supporter: "#8c9bff",
};

/** 0 (Common) to 4 (Mythical). */
export const titleTierRank = (name: string | null | undefined) =>
  tierRank(titleTier(name));

export { COSMETIC_TIERS as TITLE_TIERS };
