/**
 * Whole Spire climbs: how often a party that starts a zone at its first floor
 * reaches (and beats) the zone's elite and its boss in ONE climb. The room
 * plays it all: blessings, the second try, the party's scaling.
 * (spire-floors.ts measures one floor alone.) No gameplay is changed.
 *
 *   npx tsx scripts/balance/spire-climb.ts <level> <sizes> <climbs> [zones=1-7] [first seed=1]
 *
 *   level   hard, human (the human-like bot) or expert, as in round-robin.ts;
 *           normal is the stand-in the floors were tuned on
 *   sizes   party sizes, e.g. 1,2,4
 *   climbs  climbs per zone and size, one seed each: the same seed is the
 *           same party and the same cards before and after a change
 *
 * SPIRE_CLIMB_OUT=<file.jsonl> adds one line per climb as it ends, so a run
 * that dies keeps what it measured: run it again and the climbs already in the
 * file are skipped. SPIRE_CLIMB_REACTION=0.35 is the delay before the bots see
 * a warning (seconds). SPIRE_CLIMB_RESUMED=1 starts past the elite, with the
 * skipped floors' cards, as a party that has beaten the elite does.
 * SPIRE_CLIMB_PICKS=person|random chooses the cards otherwise than taking the
 * first (card-pick.ts); keep each way of picking in files of its own.
 * SPIRE_CLIMB_HOLD=<blessing> gives every climber that card as well, from the
 * start: against the same climbs without it, that is what the card is worth
 * (spire-card-worth.ts reads the two).
 * SPIRE_CLIMB_ONLY=halcyra,mystowl climbs only the seeds whose whole party is
 * among those champions: more climbs for a few, on the seeds a full run has.
 *
 * Read the files with scripts/balance/spire-climb-report.ts.
 */
import { climbTeam } from "./climb-teams.ts";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import {
  FIGHTER_IDS,
  RULES,
  type CharacterId,
} from "../../packages/shared/src/index.ts";
import {
  SPIRE_BLESSING_IDS,
  SPIRE_BLESSINGS,
  type SpireBlessingId,
  spireResumeFloor,
  spireZoneStart,
  spireZoneTop,
} from "../../packages/shared/src/spire.ts";
import {
  BALANCE_PROFILES,
  type BotDifficulty,
} from "../../apps/server/src/bot.ts";
import { createSpireArena } from "../../apps/server/src/spire.ts";
import { prng, repeatDice } from "../repeatable-dice";
import { CARD_PICKS, pickCard, type CardPick } from "./card-pick";
import { blame, logHurts } from "./hurt-log";
import { delayWarnings } from "./reaction";
import { climbKey, type Climb } from "./spire-climb-data";

const [
  level = "",
  sizesArg = "",
  climbsArg = "",
  zonesArg = "1-7",
  first = "1",
] = process.argv.slice(2);
const sizes = sizesArg.split(",").map(Number),
  climbs = +climbsArg,
  [zoneFrom, zoneTo = zoneFrom] = zonesArg.split("-").map(Number);
if (
  !(level in BALANCE_PROFILES) ||
  !climbs ||
  sizes.some((n) => !(n >= 1 && n <= 4))
)
  throw new Error(
    `usage: spire-climb.ts <${Object.keys(BALANCE_PROFILES).join("|")}> <sizes 1-4> <climbs> [zones] [first seed]`,
  );
const REACTION = +(process.env.SPIRE_CLIMB_REACTION ?? 0.35);
const RESUMED = process.env.SPIRE_CLIMB_RESUMED === "1";
const OUT = process.env.SPIRE_CLIMB_OUT;
const PICKS = (process.env.SPIRE_CLIMB_PICKS ?? "first") as CardPick;
if (!CARD_PICKS.includes(PICKS))
  throw new Error(`SPIRE_CLIMB_PICKS is one of ${CARD_PICKS.join(", ")}`);
const HOLD = process.env.SPIRE_CLIMB_HOLD as SpireBlessingId | undefined;
if (HOLD && !SPIRE_BLESSING_IDS.includes(HOLD))
  throw new Error(
    `SPIRE_CLIMB_HOLD is one of ${SPIRE_BLESSING_IDS.join(", ")}`,
  );
const ONLY = (process.env.SPIRE_CLIMB_ONLY ?? "").split(",").filter(Boolean);
const strangers = ONLY.filter((id) => !FIGHTER_IDS.includes(id as CharacterId));
if (strangers.length)
  throw new Error(`SPIRE_CLIMB_ONLY: no champion ${strangers.join(", ")}`);
/** A climb still going after this many game seconds is a stuck room. */
const STUCK = 60 * 60;

function climb(zone: number, size: number, seed: number): Climb {
  const began = Date.now();
  repeatDice(seed * 7919 + size * 131 + zone * 17);
  const team = climbTeam(FIGHTER_IDS, size, seed),
    from = RESUMED
      ? spireResumeFloor(zone, spireZoneTop(zone) - 1)
      : spireZoneStart(zone);
  const a = createSpireArena(`SIM${seed}`, zone);
  team.forEach((c, i) => a.add(`p${i}`, `P${i}`, c));
  a.configureSpire({
    startFloor: from,
    ceiling: spireZoneTop(zone),
    resumed: RESUMED,
  });
  a.start();
  for (const p of a.heroes()) {
    // The balance-only levels are not a stand-in's in the game, only here.
    a.standIn(p.id, level as BotDifficulty);
    a.acknowledgeInstructions(p.id);
    if (HOLD) a.raid.spire!.blessings[p.id] = { [HOLD]: 1 };
  }
  const remember = delayWarnings(a, REACTION);
  const { hurts, look } = logHurts(a);
  const s = a.raid.spire!,
    pickDice = prng(seed * 977 + zone * 13 + size);
  const falls: NonNullable<Climb["falls"]> = [];
  let floor = s.floor,
    elapsed = 0;
  const goldenOffers: Record<string, number> = {};
  let time = 0;
  // The boss's health on the tick before a fall: a second try resets it.
  const bossLeft: number[] = [];
  let left = 0,
    spent = false;
  while (!a.raid.result && time < STUCK) {
    const fighting = a.phase === "playing" && a.bossFloor();
    if (fighting)
      left =
        a.players.reduce(
          (n, p) => n + (p.raidBoss ? Math.max(0, p.hp) : 0),
          0,
        ) / a.raid.maxHp;
    if (a.phase === "playing") {
      if (s.floor !== floor || a.raid.elapsed < elapsed) hurts.length = 0;
      floor = s.floor;
      elapsed = a.raid.elapsed;
    }
    a.tick(1 / RULES.tick);
    remember();
    look();
    const fell = !spent && !!s.secondTry?.used;
    spent ||= fell;
    if (fell || (a.raid.result as string) === "defeat")
      falls.push({
        floor,
        seconds: Math.round(elapsed),
        by: blame(hurts, elapsed + 1),
      });
    if (fighting && (fell || (a.raid.result as string) === "defeat"))
      bossLeft.push(Math.round(left * 1000) / 1000);
    // Cards are taken at once.
    if (a.phase === "intermission")
      for (const id of Object.keys(s.offers)) {
        const offer = s.offers[id];
        if (!offer?.length) continue;
        if (offer.some((b) => SPIRE_BLESSINGS[b].rare))
          goldenOffers[id] = (goldenOffers[id] ?? 0) + 1;
        a.pickRite(id, pickCard(PICKS, offer, s.blessings[id] ?? {}, pickDice));
      }
    // The boss floor's briefing: everyone is ready.
    if (a.phase === "briefing")
      for (const p of a.heroes()) a.acknowledgeInstructions(p.id);
    time += 1 / RULES.tick;
  }
  if (!a.raid.result)
    throw new Error(
      `climb stuck: zone ${zone}, size ${size}, seed ${seed}, floor ${s.floor}, phase ${a.phase}`,
    );
  return {
    level,
    zone,
    size,
    seed,
    from,
    team,
    best: s.best,
    ended: s.floor,
    won: a.raid.result === "victory",
    timeUp: a.raid.result !== "victory" && a.raid.elapsed >= s.limit,
    secondTry: s.secondTry?.used?.floor,
    bossLeft,
    seconds: Math.round(s.climbSeconds),
    blessings: s.blessings,
    picks: PICKS,
    goldenOffers,
    falls,
    cpu: Math.round((Date.now() - began) / 100) / 10,
  };
}

const done = new Set(
  OUT && existsSync(OUT)
    ? readFileSync(OUT, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((line) => climbKey(JSON.parse(line) as Climb))
    : [],
);
for (let i = 0; i < climbs; i++)
  for (let zone = zoneFrom; zone <= zoneTo; zone++)
    for (const size of sizes) {
      const seed = +first + i,
        from = RESUMED
          ? spireResumeFloor(zone, spireZoneTop(zone) - 1)
          : spireZoneStart(zone);
      if (done.has(climbKey({ level, zone, size, seed, from }))) continue;
      if (
        ONLY.length &&
        !climbTeam(FIGHTER_IDS, size, seed).every((id) => ONLY.includes(id))
      )
        continue;
      const line = JSON.stringify(climb(zone, size, seed));
      if (OUT) appendFileSync(OUT, line + "\n");
      else console.log(line);
    }
