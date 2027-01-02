import { RANK_TIERS } from "../../accounts.js";
import type { CosmeticTier } from "../../cosmetic-tier.js";
import { WEEKEND_CUP } from "../../weekend-cup.js";
import { small, step, title } from "../steps.js";
import type { AchievementCard } from "../types.js";

const RANK_STEP_TIERS: readonly CosmeticTier[] = [
  "rare",
  "rare",
  "epic",
  "epic",
  "legendary",
  "mythic",
];

export const BATTLE_CARDS: readonly AchievementCard[] = [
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
  {
    id: "ultimates",
    section: "battle",
    metric: "ultimates",
    steps: [small(10, "common"), small(200, "rare")],
  },
  {
    id: "knockouts",
    section: "battle",
    metric: "kos",
    steps: [small(25, "common"), small(300, "rare")],
  },
  {
    id: "health-back",
    section: "battle",
    metric: "healed",
    steps: [small(500, "common"), small(5000, "rare", "Walk It Off")],
  },
  {
    id: "low-health",
    section: "battle",
    metric: "wins-with:low-health",
    steps: [small(1, "rare"), small(10, "epic", "By a Whisker")],
  },
  {
    id: "no-ultimate",
    section: "battle",
    metric: "wins-with:no-ultimate",
    steps: [small(3, "rare", "Saving It for Later")],
  },
  {
    id: "dashes",
    section: "battle",
    metric: "dashes",
    steps: [small(300, "common", "Can't Sit Still")],
  },
  {
    id: "orbs-in-a-fight",
    section: "battle",
    metric: "fight-orbs",
    steps: [small(50, "common")],
  },
  {
    id: "clean-sheets",
    section: "battle",
    metric: "flawless",
    steps: [small(25, "rare")],
  },
  {
    id: "knockouts-in-one",
    section: "battle",
    metric: "kos-most",
    steps: [small(6, "rare")],
  },
  {
    id: "comebacks",
    section: "battle",
    // People only: against a bot, losing two rounds first is a choice.
    metric: "pvp-comebacks",
    steps: [small(3, "epic")],
  },
];
