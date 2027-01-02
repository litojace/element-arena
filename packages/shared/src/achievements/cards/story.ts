import { FINALE_TITLE } from "../../journey.js";
import { KEEPER_TITLES } from "../../story/keeper-titles.js";
import { small, step } from "../steps.js";
import type { AchievementCard } from "../types.js";

export const STORY_CARDS: readonly AchievementCard[] = [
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
  {
    id: "story-stages",
    section: "story",
    metric: "story-stages",
    steps: [small(5, "common"), small(30, "rare")],
  },
  {
    id: "story-stars",
    section: "story",
    metric: "story-stars",
    steps: [small(30, "common"), small(90, "rare")],
  },
  {
    id: "side-stages",
    section: "story",
    metric: "sideStages",
    steps: [small(1, "common"), small(10, "rare", "Scenic Route")],
  },
  {
    id: "encores",
    section: "story",
    metric: "story-encores",
    steps: [small(3, "rare"), small(20, "epic", "One More Time")],
  },
  {
    id: "friend-hearts",
    section: "story",
    metric: "fullHearts",
    steps: [small(1, "common"), small(18, "legendary", "Everybody's Bestie")],
  },
  {
    id: "story-crew",
    section: "story",
    metric: "story-champions",
    steps: [small(6, "rare")],
  },
];
