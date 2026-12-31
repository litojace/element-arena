/**
 * The Spire's weekly challenges, played whole: how often a party finishes the
 * five floors, how long that takes and where the others end. One line per
 * climb; spire-weekly-report.ts adds them up by rule and by zone, which is
 * what ZONE_SCALE and RULE_SCALE (packages/shared/src/spire-weekly-tuning.ts) are
 * set from. No gameplay is changed.
 *
 *   npx tsx scripts/balance/spire-weekly.ts <level> <sizes> <climbs> [weeks=0-55] [normal|hard] [first seed=1]
 *
 *   level   human (the human-like bot), hard, normal or expert, as in
 *           round-robin.ts
 *   weeks   which weeks of the rotation, counted from 5 Jan 2026; 56 of
 *           them hold every rule in every zone
 *
 * Every combat number is the game's. SPIRE_WEEKLY_EVEN=1 leaves out the
 * zones' and rules' own scales, to measure what they have to make up for.
 * SPIRE_WEEKLY_PICKS=person|random chooses the cards otherwise than taking the
 * first (card-pick.ts).
 */
import {
  FIGHTER_IDS,
  RULES,
  type CharacterId,
} from "../../packages/shared/src/index.ts";
import { addDays } from "../../packages/shared/src/pacific-week.ts";
import {
  spireWeekly,
  spireWeeklyRule,
  spireWeeklySet,
} from "../../packages/shared/src/spire-weekly.ts";
import type { SpireSetDifficulty } from "../../packages/shared/src/spire-floor-set.ts";
import {
  BALANCE_PROFILES,
  type BotDifficulty,
} from "../../apps/server/src/bot.ts";
import { createSpireArena } from "../../apps/server/src/spire.ts";
import { weeklyRuleEffects } from "../../apps/server/src/spire-weekly.ts";
import { prng, repeatDice } from "../repeatable-dice";
import { CARD_PICKS, pickCard, type CardPick } from "./card-pick";
import { delayWarnings } from "./reaction";
import type { WeeklyClimb } from "./spire-weekly-data";

const [
  level = "",
  sizesArg = "",
  climbsArg = "",
  weeksArg = "0-55",
  difficulty = "normal",
  first = "1",
] = process.argv.slice(2);
const sizes = sizesArg.split(",").map(Number),
  climbs = +climbsArg,
  [weekFrom, weekTo = weekFrom] = weeksArg.split("-").map(Number);
if (
  !(level in BALANCE_PROFILES) ||
  !climbs ||
  sizes.some((n) => !(n >= 1 && n <= 4)) ||
  !["normal", "hard"].includes(difficulty)
)
  throw new Error(
    `usage: spire-weekly.ts <${Object.keys(BALANCE_PROFILES).join("|")}> <sizes 1-4> <climbs> [weeks] [normal|hard] [first seed]`,
  );
/** Seconds before the bots see a warning, as in spire-climb.ts. */
const REACTION = 0.35;
const PICKS = (process.env.SPIRE_WEEKLY_PICKS ?? "first") as CardPick;
if (!CARD_PICKS.includes(PICKS))
  throw new Error(`SPIRE_WEEKLY_PICKS is one of ${CARD_PICKS.join(", ")}`);
/** A challenge still going after this many game seconds is a stuck room. */
const STUCK = 60 * 60;

/**
 * A party of different champions, the same one for the same seed and week. The
 * first goes round the roster from week to week, so that a run of weeks is
 * played by everyone and no rule or zone rests on a few champions.
 */
function party(size: number, seed: number, index: number) {
  const rand = prng((seed * 997 + index) * 31 + size),
    team: CharacterId[] = [
      FIGHTER_IDS[(index + seed * 7) % FIGHTER_IDS.length],
    ];
  while (team.length < size) {
    const c = FIGHTER_IDS[Math.floor(rand() * FIGHTER_IDS.length)];
    if (!team.includes(c)) team.push(c);
  }
  return team;
}

function play(index: number, size: number, seed: number): WeeklyClimb {
  const weekly = spireWeekly(addDays("2026-01-05", index * 7)),
    team = party(size, seed, index),
    set = spireWeeklySet(weekly, difficulty as SpireSetDifficulty),
    rule = spireWeeklyRule(weekly.rule);
  if (process.env.SPIRE_WEEKLY_EVEN === "1")
    set.scale = { power: 1, armour: 1 };
  repeatDice(seed * 7919 + size * 131 + index * 17);
  const a = createSpireArena(`SIM${seed}`, weekly.zone);
  team.forEach((c, i) => a.add(`p${i}`, `P${i}`, c));
  a.playFloorSet(set, rule && weeklyRuleEffects(rule));
  a.start();
  for (const p of a.heroes()) {
    a.standIn(p.id, level as BotDifficulty);
    a.acknowledgeInstructions(p.id);
  }
  const remember = delayWarnings(a, REACTION),
    s = a.raid.spire!,
    pickDice = prng(seed * 977 + index * 13 + size);
  let time = 0;
  while (!a.raid.result && time < STUCK) {
    a.tick(1 / RULES.tick);
    remember();
    // Cards are taken at once.
    if (a.phase === "intermission")
      for (const id of Object.keys(s.offers)) {
        const offer = s.offers[id];
        if (offer?.length)
          a.pickRite(
            id,
            pickCard(PICKS, offer, s.blessings[id] ?? {}, pickDice),
          );
      }
    time += 1 / RULES.tick;
  }
  if (!a.raid.result)
    throw new Error(
      `challenge stuck: week ${index}, size ${size}, seed ${seed}, floor ${s.floor}, phase ${a.phase}`,
    );
  return {
    level,
    difficulty: set.difficulty,
    index,
    zone: weekly.zone,
    rule: weekly.rule,
    size,
    seed,
    team,
    cleared: s.set!.cleared,
    won: a.raid.result === "victory",
    timeUp: a.raid.result !== "victory" && a.raid.elapsed >= s.limit,
    secondTry: s.secondTry?.used
      ? set.floors.indexOf(s.secondTry.used.floor) + 1
      : undefined,
    seconds: Math.round(s.climbSeconds),
    whole: Math.round(time),
  };
}

for (let i = 0; i < climbs; i++)
  for (let index = weekFrom; index <= weekTo; index++)
    for (const size of sizes)
      console.log(JSON.stringify(play(index, size, +first + i)));
