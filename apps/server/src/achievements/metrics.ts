/**
 * What the catalogue's metrics mean in the database's facts
 * (arena_player_facts, migration 20270102180000_achievements_2_0.sql). A
 * metric that isn't here is a fact's own name ("raid-wins:gloomshade").
 * docs/achievements-server.md lists them for whoever writes a goal.
 */
import {
  PLAZA_FISH_TITLES,
  type PlazaFishTitle,
} from "../../../../packages/shared/src/plaza-fish-titles.js";
import { PLAZA_FISH } from "../../../../packages/shared/src/plaza-fish.js";
import { SPIRE_PAIRS } from "../../../../packages/shared/src/spire-rares.js";
import { FIGHTER_IDS } from "../../../../packages/shared/src/index.js";
import { friendRef } from "../../../../packages/shared/src/story/friendship.js";
import { STORY_CHAPTERS } from "../../../../packages/shared/src/story/catalog.js";
import {
  chestRef,
  stageRef,
} from "../../../../packages/shared/src/story/rewards.js";
import type { StoryChapter } from "../../../../packages/shared/src/story/types.js";

/** How the database reads a metric (arena_achievement_counts). */
export type MetricSpec =
  /** One fact's number. */
  | { name: string }
  /** How many facts start with this and have `least` (1) or more. */
  | { kinds: string; least?: number }
  /** How many of these facts have `least` (1) or more. */
  | { of: readonly string[]; least?: number }
  /** 1 once every one of these facts is there. */
  | { every: readonly string[] };

const storyFact = (ref: string) => `story:${ref}`;
/** The chapters with a Keeper: every one but the finale. */
const KEEPER_CHAPTERS = STORY_CHAPTERS.slice(0, -1);
const FINALE = STORY_CHAPTERS[STORY_CHAPTERS.length - 1];
const stampOf = (c: StoryChapter) => storyFact(stageRef(c.finale));
const goldOf = (c: StoryChapter) =>
  storyFact(chestRef(c.id, Math.max(...c.chests.map((chest) => chest.stars))));

/** The fish a pond title asks for, by the title's id. */
function fishOf(id: PlazaFishTitle["id"]): string[] {
  const goal = PLAZA_FISH_TITLES.find((t) => t.id === id)?.goal;
  if (!goal || !("fish" in goal))
    throw new Error(`Achievements: the pond title ${id} names no fish`);
  return goal.fish.map((fish) => `fish:${fish}`);
}

const sideStages = STORY_CHAPTERS.flatMap((c) =>
  c.stages.filter((s) => s.trail === "side"),
);
const pairFact = ({ common, rare }: (typeof SPIRE_PAIRS)[number]) =>
  ["blessing-pair", ...[common, rare].sort()].join(":");

export const METRICS: Readonly<Record<string, MetricSpec>> = {
  // First steps
  wins: { name: "wins" },
  modes: { kinds: "mode:" },
  friends: { name: "friends-most" },
  missionDays: { name: "mission-days" },
  // Battle
  pvpWins: { name: "pvp-wins" },
  flawless: { name: "flawless" },
  combos: { name: "combos-most" },
  hardBotWins: { name: "bot-wins:hard" },
  mostAgainstOne: { name: "same-person-most" },
  rivalsBeaten: { name: "rivals-beaten" },
  comebacks: { name: "comebacks" },
  bestStreak: { name: "streak-best" },
  cupWins: { name: "cup-wins" },
  rankTier: { name: "rank-tier" },
  courtsWon: { kinds: "wins-on:" },
  arcadeTwists: { kinds: "arcade-won:" },
  // Champions
  championsPlayed: { kinds: "matches-as:" },
  championsWon: { kinds: "pvp-wins-as:" },
  bronzeChampions: { name: "mastery:bronze" },
  crystalChampions: { name: "mastery:crystal" },
  twiceMythic: { name: "twice-mythic" },
  // Raids
  bossesBeaten: { kinds: "raid-wins:" },
  bossesThrice: { kinds: "raid-wins:", least: 3 },
  bossesTen: { kinds: "raid-wins:", least: 10 },
  raidClears: { name: "raid-wins" },
  bossJobs: { kinds: "raid-job:" },
  bossFeats: { kinds: "raid-feat:" },
  bossesNoDowns: { kinds: "raid-no-downs:" },
  bossesFast: { kinds: "raid-fast:" },
  bossesSolo: { kinds: "raid-solo:" },
  raidChampions: { kinds: "raid-wins-as:" },
  // The Spire
  spireFloor: { name: "spire-floor" },
  spireWeeks: { name: "spire-weeks" },
  blessingKinds: { kinds: "blessing:" },
  blessingPairs: { of: SPIRE_PAIRS.map(pairFact) },
  // The story
  keepers: { of: KEEPER_CHAPTERS.map(stampOf) },
  goldChapters: { of: STORY_CHAPTERS.map(goldOf) },
  finale: { name: stampOf(FINALE) },
  sideStages: { of: sideStages.map((s) => storyFact(stageRef(s.id))) },
  fullHearts: { of: FIGHTER_IDS.map((id) => storyFact(friendRef(id, 3))) },
  // The Plaza
  fishKinds: { name: "fish-kinds" },
  fishCaught: { name: "fish-caught" },
  plazaDays: { name: "plaza-days" },
  perfectCatches: { name: "perfect-catches" },
  legendaryFish: { of: fishOf("legend") },
  nightFishAll: { every: fishOf("night") },
  dayFishAll: {
    every: PLAZA_FISH.filter((f) => f.time === "day").map(
      (f) => `fish:${f.id}`,
    ),
  },
  rareFishAll: { every: fishOf("rares") },
  firstPondFish: { of: fishOf("first-pond") },
  // Friends
  partyDays: { name: "party-days" },
  honors: { name: "honors" },
  teamWins: { name: "pvp-wins:teams" },
  mostFriendsInWin: { name: "party-friends" },
  partyFloor: { name: "party-floor" },
  partyBosses: { kinds: "party-boss:" },
};

/** What a catalogue's metric asks the database for. */
export const metricSpec = (metric: string): MetricSpec =>
  Object.hasOwn(METRICS, metric) ? METRICS[metric] : { name: metric };
