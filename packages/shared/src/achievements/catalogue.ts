import type { CosmeticTier } from "../cosmetic-tier.js";
import { RANK_TIERS } from "../accounts.js";
import { KEEPER_TITLES } from "../story/keeper-titles.js";
import { RAID_REWARDS, type RaidRule } from "../raid.js";
import { SPIRE_REWARDS } from "../spire.js";
import { TWICE_MYTHIC_TITLE } from "../shop.js";
import { FINALE_TITLE } from "../journey.js";
import { WEEKEND_CUP } from "../weekend-cup.js";
import type {
  AchievementCard,
  AchievementMilestone,
  AchievementSectionGift,
  AchievementStep,
  TodaysGrant,
} from "./types.js";

/**
 * Every achievement of version 2.0, in one table. Nothing here grants a
 * second copy of a reward: `today` names what another part of the game
 * already gives for that deed, and its coins are `NEW_COINS` only where the
 * deed pays no coins of its own.
 */

/** New coins for a step, by how hard it is. */
export const NEW_COINS: Readonly<Record<CosmeticTier, number>> = {
  common: 50,
  rare: 150,
  epic: 300,
  legendary: 600,
  mythic: 1500,
};

const step = (
  at: number,
  tier: CosmeticTier,
  today?: TodaysGrant,
): AchievementStep => ({
  at,
  tier,
  coins: today?.coins ? 0 : NEW_COINS[tier],
  ...(today ? { today } : {}),
});
/** A title granted today, and the coins that come with it, if any. */
const title = (
  by: TodaysGrant["by"],
  name: string,
  coins?: number,
): TodaysGrant => ({ by, titles: [name], ...(coins ? { coins } : {}) });

/** The raid rewards of one kind, every boss's: what a raid step shows. */
function raidGrant(match: (rule: RaidRule) => boolean): TodaysGrant {
  const rewards = RAID_REWARDS.filter((r) => match(r.rule));
  return {
    by: "raid",
    titles: rewards.filter((r) => r.slot === "title").map((r) => r.name),
    items: rewards.filter((r) => r.slot !== "title").map((r) => r.id),
  };
}
const clears = (...counts: number[]) =>
  raidGrant((r) => r.kind === "clears" && counts.includes(r.n));

/** A Spire floor's own coins and title. */
function spireGrant(floor: number): TodaysGrant {
  const at = SPIRE_REWARDS.filter((r) => r.floor === floor);
  return {
    by: "spire",
    titles: at.filter((r) => r.kind === "title").map((r) => r.item),
    coins: at.reduce((sum, r) => sum + r.amount, 0),
  };
}
const SPIRE_STEPS: readonly [number, CosmeticTier][] = [
  [5, "rare"],
  [10, "rare"],
  [20, "epic"],
  [30, "epic"],
  [40, "legendary"],
  [50, "legendary"],
  [60, "legendary"],
  [70, "mythic"],
];
const RANK_STEP_TIERS: readonly CosmeticTier[] = [
  "rare",
  "rare",
  "epic",
  "epic",
  "legendary",
  "mythic",
];

export const ACHIEVEMENTS: readonly AchievementCard[] = [
  /* ---------------------------------------------------- first steps (4) */
  {
    id: "first-win",
    section: "first-steps",
    metric: "wins",
    steps: [step(1, "common", title("achievement", "First Victory"))],
  },
  {
    id: "a-bit-of-everything",
    section: "first-steps",
    metric: "modes",
    steps: [step(3, "common"), step(5, "rare")],
  },
  {
    id: "first-friend",
    section: "first-steps",
    metric: "friends",
    steps: [step(1, "common")],
  },
  {
    id: "mission-days",
    section: "first-steps",
    metric: "missionDays",
    steps: [step(1, "common"), step(7, "rare"), step(30, "epic")],
  },
  /* --------------------------------------------------------- battle (10) */
  {
    id: "wins",
    section: "battle",
    metric: "pvpWins",
    steps: [
      step(1, "common"),
      step(10, "rare", title("achievement", "Seasoned Brawler")),
      step(50, "epic", title("achievement", "Arena Legend")),
      step(100, "legendary"),
    ],
  },
  {
    id: "flawless",
    section: "battle",
    metric: "flawless",
    steps: [step(1, "rare", title("achievement", "Flawless"))],
  },
  {
    id: "combo-artist",
    section: "battle",
    metric: "combos",
    steps: [step(5, "rare", title("achievement", "Combo Artist"))],
  },
  {
    id: "bot-breaker",
    section: "battle",
    metric: "hardBotWins",
    steps: [step(1, "rare", title("achievement", "Bot Breaker"))],
  },
  {
    id: "rivals",
    section: "battle",
    metric: "mostAgainstOne",
    steps: [step(10, "rare", title("achievement", "Sworn Rivals"))],
  },
  {
    id: "rival-slayer",
    section: "battle",
    metric: "rivalsBeaten",
    steps: [step(1, "rare", title("rival", "Rival Slayer"))],
  },
  {
    id: "comeback",
    section: "battle",
    metric: "comebacks",
    steps: [step(1, "epic", title("achievement", "Comeback Kid"))],
  },
  {
    id: "streak",
    section: "battle",
    metric: "bestStreak",
    steps: [step(3, "rare"), step(5, "epic"), step(10, "legendary")],
  },
  {
    id: "weekend-cup",
    section: "battle",
    metric: "cupWins",
    steps: [
      step(1, "epic", {
        by: "cup",
        titles: [WEEKEND_CUP.title],
        items: [WEEKEND_CUP.frame],
        coins: WEEKEND_CUP.coins[0],
      }),
    ],
  },
  {
    id: "rank-road",
    section: "battle",
    metric: "rankTier",
    steps: RANK_TIERS.slice(1).map((t, i) =>
      step(i + 1, RANK_STEP_TIERS[i], title("rank", t.name, t.coins)),
    ),
  },
  /* ------------------------------------------------------- champions (4) */
  {
    id: "win-with",
    section: "champions",
    metric: "championsWon",
    steps: [
      step(3, "common"),
      step(8, "epic", title("achievement", "Elemental Master")),
      step(18, "legendary"),
    ],
  },
  {
    id: "bronze-mastery",
    section: "champions",
    metric: "bronzeChampions",
    steps: [step(3, "common"), step(9, "rare"), step(18, "epic")],
  },
  {
    id: "crystal-mastery",
    section: "champions",
    metric: "crystalChampions",
    // One is paid by mastery itself: 250 coins and "<Champion> Master".
    steps: [
      step(1, "epic", { by: "mastery", coins: 250 }),
      step(3, "legendary"),
    ],
  },
  {
    id: "twice-mythic",
    section: "champions",
    metric: "twiceMythic",
    steps: [step(1, "legendary", title("mythic", TWICE_MYTHIC_TITLE))],
  },
  /* ---------------------------------------------------------- raids (9) */
  {
    id: "bosses-beaten",
    section: "raids",
    metric: "bossesBeaten",
    steps: [step(1, "rare", clears(1)), step(4, "rare"), step(7, "epic")],
  },
  {
    id: "bosses-thrice",
    section: "raids",
    metric: "bossesThrice",
    steps: [step(1, "epic", clears(3)), step(7, "legendary")],
  },
  {
    id: "bosses-ten",
    section: "raids",
    metric: "bossesTen",
    steps: [step(1, "legendary", clears(5, 10)), step(7, "legendary")],
  },
  {
    id: "raid-clears",
    section: "raids",
    metric: "raidClears",
    steps: [
      step(10, "rare"),
      step(50, "epic"),
      step(
        100,
        "legendary",
        raidGrant((r) => r.kind === "total-clears"),
      ),
    ],
  },
  {
    id: "boss-jobs",
    section: "raids",
    metric: "bossJobs",
    steps: [
      step(
        1,
        "epic",
        raidGrant((r) => r.kind === "stat"),
      ),
      step(7, "legendary"),
    ],
  },
  {
    id: "boss-feats",
    section: "raids",
    metric: "bossFeats",
    steps: [
      step(
        1,
        "epic",
        raidGrant((r) => r.kind === "feat"),
      ),
      step(7, "legendary"),
    ],
  },
  {
    id: "no-downs",
    section: "raids",
    metric: "bossesNoDowns",
    steps: [
      step(
        1,
        "epic",
        raidGrant((r) => r.kind === "flawless"),
      ),
      step(7, "legendary"),
    ],
  },
  {
    id: "boss-speed",
    section: "raids",
    metric: "bossesFast",
    steps: [
      step(
        1,
        "epic",
        raidGrant((r) => r.kind === "speed"),
      ),
      step(7, "legendary"),
    ],
  },
  {
    id: "boss-solo",
    section: "raids",
    metric: "bossesSolo",
    steps: [
      step(
        1,
        "legendary",
        raidGrant((r) => r.kind === "solo"),
      ),
      step(7, "legendary"),
    ],
  },
  /* ---------------------------------------------------------- spire (2) */
  {
    id: "spire-climb",
    section: "spire",
    metric: "spireFloor",
    steps: SPIRE_STEPS.map(([floor, tier]) =>
      step(floor, tier, spireGrant(floor)),
    ),
  },
  {
    id: "spire-weekly",
    section: "spire",
    metric: "spireWeeks",
    steps: [step(1, "rare"), step(4, "epic", title("spire", "Rule Bender"))],
  },
  /* ---------------------------------------------------------- story (3) */
  {
    id: "keepers",
    section: "story",
    metric: "keepers",
    steps: [
      step(1, "rare", {
        by: "story",
        titles: Object.values(KEEPER_TITLES).map((k) => k.title),
        coins: 150,
      }),
      step(3, "rare"),
      step(7, "epic"),
    ],
  },
  {
    id: "gold-chapters",
    section: "story",
    metric: "goldChapters",
    steps: [
      step(1, "epic", { by: "story", coins: 200 }),
      step(3, "epic"),
      step(7, "legendary"),
    ],
  },
  {
    id: "finale",
    section: "story",
    metric: "finale",
    steps: [
      step(1, "legendary", {
        by: "story",
        titles: [FINALE_TITLE],
        items: ["eighth-note-aura", "octave-entrance"],
      }),
    ],
  },
  /* ---------------------------------------------------------- plaza (8) */
  {
    id: "fish-kinds",
    section: "plaza",
    metric: "fishKinds",
    steps: [
      step(1, "common", title("pond", "First Nibble")),
      step(10, "common", title("pond", "Pond Pal")),
      step(25, "rare", title("pond", "Fish Whisperer")),
      step(52, "legendary", title("pond", "Legend of the Pond")),
    ],
  },
  {
    id: "plaza-days",
    section: "plaza",
    metric: "plazaDays",
    steps: [step(1, "common"), step(7, "rare"), step(30, "epic")],
  },
  {
    id: "steady-paws",
    section: "plaza",
    metric: "perfectCatches",
    steps: [step(1, "rare", title("pond", "Steady Paws"))],
  },
  {
    id: "big-fish",
    section: "plaza",
    metric: "legendaryFish",
    steps: [step(1, "rare", title("pond", "Big Fish Energy"))],
  },
  {
    id: "fish-caught",
    section: "plaza",
    metric: "fishCaught",
    steps: [
      step(100, "rare", title("pond", "Hooked")),
      step(500, "epic", title("pond", "Gone Fishing")),
      step(1000, "legendary", title("pond", "Old Salt")),
    ],
  },
  {
    id: "night-fish",
    section: "plaza",
    metric: "nightFishAll",
    steps: [step(1, "epic", title("pond", "Night Shift"))],
  },
  {
    id: "rare-fish",
    section: "plaza",
    metric: "rareFishAll",
    steps: [step(1, "epic", title("pond", "Rare Breed"))],
  },
  {
    id: "first-fish-book",
    section: "plaza",
    metric: "firstPondFish",
    steps: [step(22, "legendary", title("pond", "Master Angler"))],
  },
  /* -------------------------------------------------------- friends (6) */
  {
    id: "party-days",
    section: "friends",
    metric: "partyDays",
    steps: [
      step(1, "rare", title("party", "Better Together")),
      step(7, "epic", { by: "party", items: ["besties-frame"] }),
      step(15, "epic", { by: "party", items: ["high-five-finale"] }),
      step(30, "legendary", title("party", "Inseparable")),
    ],
  },
  {
    id: "honors",
    section: "friends",
    metric: "honors",
    // Honors pay their own coins today: 50 at 10, 100 at 25, 150 at 50.
    steps: [
      step(10, "common", { by: "honor", coins: 50 }),
      step(50, "rare", title("honor", "Good Sport", 150)),
    ],
  },
  {
    id: "duo-wins",
    section: "friends",
    metric: "teamWins",
    steps: [
      step(10, "rare", title("achievement", "Dynamic Duo")),
      step(50, "epic"),
    ],
  },
  {
    id: "squad",
    section: "friends",
    metric: "mostFriendsInWin",
    steps: [step(2, "epic", title("party", "Squad Goals"))],
  },
  {
    id: "climb-together",
    section: "friends",
    metric: "partyFloor",
    steps: [step(10, "epic", title("party", "Partners in Climb"))],
  },
  {
    id: "bosses-together",
    section: "friends",
    metric: "partyBosses",
    steps: [
      step(3, "rare"),
      step(7, "legendary", title("party", "Dream Team")),
    ],
  },
];

/**
 * Gifts for a number of medals, one at each of the five tiers. The last is
 * Mythical because its count can't be reached by time alone: it also asks
 * for the Spire's summit and every boss beaten solo without going down.
 */
export const ACHIEVEMENT_MILESTONES: readonly AchievementMilestone[] = [
  { medals: 10, tier: "common", title: "Shelf Starter", coins: 200 },
  {
    medals: 25,
    tier: "rare",
    title: "Medal Magnet",
    coins: 300,
    item: { slot: "frame", id: "trophy-shelf-frame" },
  },
  {
    medals: 45,
    tier: "epic",
    title: "Overachiever",
    coins: 500,
    item: { slot: "entrance", id: "winners-podium-entrance" },
  },
  {
    medals: 70,
    tier: "legendary",
    title: "Main Character",
    coins: 1000,
    item: { slot: "aura", id: "champions-belt-aura" },
  },
  {
    medals: 90,
    tier: "mythic",
    title: "Nothing Left to Prove",
    coins: 2000,
    item: { slot: "victory", id: "hall-of-fame-victory" },
    needs: ["spire-climb", "boss-solo"],
  },
];

/** Gifts for finishing every card of a section. */
export const ACHIEVEMENT_SECTION_GIFTS: readonly AchievementSectionGift[] = [];

/** Titles that are no achievement, and why: kept by whoever has them. */
export const TITLES_NOT_COUNTED: Readonly<Record<string, string>> = {
  Founder: "bought",
  "Gilded Cragbreaker": "luck: one raid in twenty",
  Sprout: "the rank everybody starts at",
};
