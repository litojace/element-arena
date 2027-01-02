import { small, step, title } from "../steps.js";
import type { AchievementCard } from "../types.js";

export const PLAZA_CARDS: readonly AchievementCard[] = [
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
  {
    id: "photo-days",
    section: "plaza",
    metric: "photo-days",
    steps: [small(1, "common", "Say Cheese"), small(20, "rare")],
  },
  {
    id: "goal-days",
    section: "plaza",
    metric: "goal-days",
    steps: [small(1, "common"), small(15, "rare", "Goal Machine")],
  },
  {
    id: "lap-days",
    section: "plaza",
    metric: "lap-days",
    steps: [small(3, "common", "Zoomies")],
  },
  {
    id: "plaza-orbs",
    section: "plaza",
    metric: "orbs",
    steps: [small(50, "common", "Shiny Thing Spotter"), small(1000, "rare")],
  },
  {
    id: "gift-boxes",
    section: "plaza",
    metric: "plaza-gifts",
    steps: [small(5, "common"), small(60, "rare", "Box Buddy")],
  },
  {
    id: "gift-thanks",
    section: "plaza",
    metric: "plaza-thanks",
    steps: [small(10, "rare")],
  },
  {
    id: "plaza-goals",
    section: "plaza",
    metric: "plaza-quests",
    steps: [small(30, "common")],
  },
  {
    id: "fountain-scale",
    section: "plaza",
    metric: "fountain-scales",
    steps: [small(1, "common")],
  },
  {
    id: "day-fish",
    section: "plaza",
    metric: "dayFishAll",
    steps: [small(1, "rare", "Early Bird")],
  },
  {
    id: "perfect-catches",
    section: "plaza",
    metric: "perfect-catches",
    steps: [small(25, "epic")],
  },
];
