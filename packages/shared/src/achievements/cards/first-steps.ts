import { small, step, title } from "../steps.js";
import type { AchievementCard } from "../types.js";

export const FIRST_STEPS_CARDS: readonly AchievementCard[] = [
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
  {
    id: "play-days",
    section: "first-steps",
    metric: "play-days",
    steps: [small(5, "common"), small(50, "rare", "Part of the Furniture")],
  },
  {
    id: "daily-gifts",
    section: "first-steps",
    metric: "daily-gifts",
    steps: [small(7, "common")],
  },
  {
    id: "titles-held",
    section: "first-steps",
    metric: "titles",
    steps: [small(5, "common", "Title Deed"), small(25, "rare")],
  },
  {
    id: "try-everybody",
    section: "first-steps",
    metric: "champions-played",
    steps: [small(6, "common")],
  },
  {
    id: "seasons",
    section: "first-steps",
    metric: "season-badges",
    steps: [small(1, "common"), small(4, "epic", "Four Seasons")],
  },
];
