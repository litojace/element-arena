/**
 * What the achievements pay, beside a Legendary skin: newcomers' first weeks,
 * the strongest veteran the day they open, and everything there is.
 *
 *   npx tsx scripts/achievements/coin-sums.mts
 *
 * The weeks and the veteran leave out the secrets, and what the deeds
 * themselves already pay. The newcomers are made up; change their week here
 * and run it again.
 */
import { SECRETS } from "../../apps/server/src/achievements/secrets";
import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENTS,
} from "../../packages/shared/src/achievements/catalogue";
import {
  milestoneReached,
  NEW_COINS_IN_ALL,
  stepsDone,
  type AchievementCounts,
} from "../../packages/shared/src/achievements/tally";
import { SHOP_PRICES } from "../../packages/shared/src/shop-prices";

/** Two matches won, a raid, a look at the story and the Plaza. */
const LIGHT_WEEK: AchievementCounts = {
  wins: 2,
  modes: 3,
  missionDays: 1,
  "play-days": 2,
  kos: 5,
  raidClears: 1,
  bossesBeaten: 1,
  keepers: 1,
  "story-stages": 5,
  fishKinds: 1,
  plazaDays: 1,
  "photo-days": 1,
  "goal-days": 1,
};
/**
 * Every day, with the fights of today's busiest tenth of accounts in their
 * first seven days (2 Jan 2027: 9 matches, 7 raids won, nobody beaten).
 */
const BUSY_WEEK: AchievementCounts = {
  wins: 6,
  modes: 5,
  friends: 1,
  missionDays: 7,
  "play-days": 7,
  "daily-gifts": 7,
  championsPlayed: 3,
  combos: 5,
  hardBotWins: 1,
  kos: 25,
  ultimates: 20,
  healed: 500,
  courtsWon: 4,
  championsWon: 3,
  "combos-as:voltkit": 5,
  raidClears: 7,
  bossesBeaten: 3,
  raidChampions: 3,
  "raid-revives": 1,
  spireFloor: 10,
  spireWeeks: 1,
  blessingKinds: 5,
  keepers: 3,
  "story-stages": 30,
  "story-stars": 30,
  sideStages: 1,
  fullHearts: 1,
  fishKinds: 10,
  plazaDays: 7,
  perfectCatches: 1,
  "photo-days": 1,
  "goal-days": 1,
  orbs: 50,
  titles: 5,
};
const WITH_FRIENDS: AchievementCounts = {
  ...BUSY_WEEK,
  pvpWins: 1,
  partyDays: 7,
  partyBosses: 1,
  "honors-given": 5,
};
/**
 * A ceiling, not a player: the highest anybody has of each goal measured in
 * production on 2 Jan 2027, as if one person had them all.
 */
const BEST_OF_ALL: AchievementCounts = {
  wins: 211,
  pvpWins: 47,
  teamWins: 5,
  championsWon: 15,
  kos: 510,
  courtsWon: 8,
  raidClears: 106,
  bossesBeaten: 7,
  bossesThrice: 6,
  bossesTen: 2,
  bronzeChampions: 12,
  crystalChampions: 0,
  twiceMythic: 1,
  spireFloor: 11,
  spireWeeks: 1,
  fishKinds: 27,
  firstPondFish: 21,
  fishCaught: 69,
  plazaDays: 23,
  "plaza-quests": 69,
  missionDays: 5,
  partyDays: 5,
  mostFriendsInWin: 1,
  partyFloor: 7,
  "party-floor": 7,
  partyBosses: 3,
  "cup-podiums": 0,
  cupWins: 0,
  honors: 0,
  "honors-given": 0,
  bossJobs: 2,
  bossFeats: 7,
  bossesNoDowns: 7,
  bossesSolo: 7,
  bossesFast: 6,
  rivalsBeaten: 2,
};
/** Counted from 2.0 on, or played in the story, which opens with it. */
const STARTS_AT_0 =
  /^(ultimates|healed|minutes|dashes|fight-orbs|wins-with:|arcadeTwists|keepers|goldChapters|finale|story-|sideStages|fullHearts)/;

function coinsFor(counts: AchievementCounts) {
  const steps = ACHIEVEMENTS.flatMap((card) =>
    card.steps.slice(0, stepsDone(card, counts)),
  );
  const milestones = ACHIEVEMENT_MILESTONES.filter((m) =>
    milestoneReached(m, counts),
  );
  return [...steps, ...milestones].reduce((sum, gift) => sum + gift.coins, 0);
}
/** Every goal that counts the past and isn't measured above is done. */
const UNMEASURED = Object.fromEntries(
  ACHIEVEMENTS.map((card) => card.metric)
    .filter((metric) => !STARTS_AT_0.test(metric))
    .map((metric) => [metric, Infinity]),
);

const LEGENDARY = SHOP_PRICES.skin.legendary;
const print = (who: string, coins: number) =>
  console.log(
    `${who}: ${coins.toLocaleString("en-US")} coins, ${(coins / LEGENDARY).toFixed(1)} Legendary skins`,
  );
print("A light newcomer's first week", coinsFor(LIGHT_WEEK));
print("A busy newcomer's first week", coinsFor(BUSY_WEEK));
print("The same with friends and a win over a person", coinsFor(WITH_FRIENDS));
print(
  "The strongest veteran on day one, at most",
  coinsFor({ ...UNMEASURED, ...BEST_OF_ALL }),
);
const shown = NEW_COINS_IN_ALL.steps + NEW_COINS_IN_ALL.milestones;
const secret = SECRETS.flatMap((card) => card.steps).reduce(
  (sum, step) => sum + step.coins,
  0,
);
print("Everything the tab shows", shown);
print("Everything there is, secrets too", shown + secret);
