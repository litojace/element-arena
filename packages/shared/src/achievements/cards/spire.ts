import type { CosmeticTier } from "../../cosmetic-tier.js";
import { SPIRE_REWARDS } from "../../spire.js";
import { small, step, title } from "../steps.js";
import type { AchievementCard, TodaysGrant } from "../types.js";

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

export const SPIRE_CARDS: readonly AchievementCard[] = [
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
  {
    id: "blessings",
    section: "spire",
    metric: "blessing-kinds",
    steps: [small(5, "common"), small(15, "rare", "Blessed and Stressed")],
  },
  {
    id: "blessing-pairs",
    section: "spire",
    metric: "blessing-pairs",
    steps: [small(3, "epic")],
  },
  {
    id: "rope-team",
    section: "spire",
    metric: "party-floor",
    steps: [small(5, "common"), small(30, "epic")],
  },
  {
    id: "weekly-hard",
    section: "spire",
    metric: "spire-hard-weeks",
    steps: [small(1, "epic"), small(4, "legendary", "Glutton for Floors")],
  },
  {
    id: "weekly-rules",
    section: "spire",
    metric: "spire-rules",
    steps: [small(4, "rare")],
  },
  {
    id: "spire-crew",
    section: "spire",
    metric: "spire-champions",
    steps: [small(5, "rare")],
  },
];
