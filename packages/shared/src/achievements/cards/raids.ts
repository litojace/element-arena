import { RAID_REWARDS, type RaidRule } from "../../raid.js";
import { RAID_BOSS_ORDER } from "../../raid-roster.js";
import { small, step } from "../steps.js";
import type { AchievementCard, TodaysGrant } from "../types.js";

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

export const RAIDS_CARDS: readonly AchievementCard[] = [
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
  ...RAID_BOSS_ORDER.map((boss): AchievementCard => ({
    id: `trick-${boss}`,
    section: "raids",
    metric: `raid-trick:${boss}`,
    steps: [small(10, "common")],
  })),
  {
    id: "revives",
    section: "raids",
    metric: "raid-revives",
    steps: [small(1, "common"), small(10, "rare", "Up You Get")],
  },
];
