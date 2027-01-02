import { small } from "../steps.js";
import type { AchievementCard } from "../types.js";

/** The courts players fight on, in the game's rotation. */
const COURTS = [
  "classic",
  "tide-pools",
  "ember-forge",
  "shifting-ruins",
  "crystal-hollow",
  "neon-rooftop",
  "frostbite-lake",
  "sandstorm-canyon",
] as const;

/** Places and ways to play. Wins against bots count: few people are on. */
export const COURTS_CARDS: readonly AchievementCard[] = [
  ...COURTS.map((court): AchievementCard => ({
    id: `court-${court}`,
    section: "courts",
    metric: `wins-on:${court}`,
    steps: [small(3, "common")],
  })),
  {
    id: "every-court",
    section: "courts",
    metric: "courtsWon",
    steps: [small(8, "rare", "Court Hopper")],
  },
  {
    id: "free-for-all",
    section: "courts",
    metric: "wins:ffa",
    steps: [small(1, "common"), small(10, "rare", "Last One Standing")],
  },
  {
    id: "roulette",
    section: "courts",
    metric: "wins-with:roulette",
    steps: [small(1, "common"), small(5, "rare", "Random Is My Main")],
  },
  {
    id: "arcade-twists",
    section: "courts",
    metric: "arcadeTwists",
    steps: [small(3, "common")],
  },
  {
    id: "golden-hour",
    section: "courts",
    metric: "golden-wins",
    steps: [small(1, "common"), small(10, "rare", "Golden Hour Glow")],
  },
  {
    id: "cup-podium",
    section: "courts",
    metric: "cup-podiums",
    steps: [small(1, "epic")],
  },
  {
    id: "hard-bots",
    section: "courts",
    metric: "bot-wins:hard",
    steps: [small(10, "rare"), small(50, "epic")],
  },
];
