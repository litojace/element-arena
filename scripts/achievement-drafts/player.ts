import { ACHIEVEMENTS } from "../../packages/shared/src/achievements/catalogue";
import type { AchievementCounts } from "../../packages/shared/src/achievements/tally";

/** A made-up player in the middle of it all, for the drafts. */
export const COUNTS: AchievementCounts = {
  wins: 64,
  modes: 5,
  friends: 4,
  missionDays: 9,
  pvpWins: 43,
  flawless: 3,
  combos: 6,
  hardBotWins: 7,
  mostAgainstOne: 8,
  rivalsBeaten: 2,
  comebacks: 1,
  bestStreak: 4,
  cupWins: 0,
  rankTier: 2,
  championsWon: 7,
  bronzeChampions: 8,
  crystalChampions: 0,
  twiceMythic: 0,
  bossesBeaten: 6,
  bossesThrice: 2,
  bossesTen: 0,
  raidClears: 27,
  bossJobs: 1,
  bossFeats: 1,
  bossesNoDowns: 2,
  bossesFast: 0,
  bossesSolo: 1,
  spireFloor: 23,
  spireWeeks: 1,
  keepers: 4,
  goldChapters: 1,
  finale: 0,
  fishKinds: 19,
  plazaDays: 11,
  perfectCatches: 1,
  legendaryFish: 0,
  fishCaught: 86,
  nightFishAll: 0,
  rareFishAll: 0,
  firstPondFish: 15,
  partyDays: 6,
  honors: 12,
  teamWins: 11,
  mostFriendsInWin: 2,
  partyFloor: 7,
  partyBosses: 3,
};
/** Steps reached and not claimed yet, as "card at". */
export const WAITING = new Set([
  "duo-wins 10",
  "keepers 3",
  "fish-kinds 10",
  "squad 2",
]);
/** Nothing waiting: the same player after Claim all. */
export const everyStep = ACHIEVEMENTS.flatMap((c) =>
  c.steps.map((s) => `${c.id} ${s.at}`),
);
