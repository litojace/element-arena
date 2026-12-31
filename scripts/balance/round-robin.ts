/**
 * One shard of a bot round robin on the real server Arena: every pair of
 * champions plays `games` matches (sides alternate), one result row per match.
 *
 *   npx tsx scripts/balance/round-robin.ts <factors.json|-> <shard> <shards> <games> <expert|hard|normal|easy> <out.json>
 *
 * factors.json maps champion id to a strength factor (health × f, basic
 * interval ÷ √f, rounded to 5 ms); "-" means none. BOT_OVERRIDE (JSON, e.g.
 * {"hard":{"rest":0.34}}) overrides bot profile settings for the run;
 * RR_SEED (default 5000) picks another set of seeded matches; RR_ONLY
 * (comma-separated ids) plays only the pairings that include one of them;
 * RR_COURTS=1 plays each match on a random PvP court with the spawn zones, as
 * real rooms do (the default stays on Classic with the fixed spawns);
 * RR_COURT=<court id> plays every match on that court, with the spawn zones.
 *
 * "expert" is the balance-only bot (EXPERT_PROFILE in apps/server/src/bot.ts:
 * Hard plus the counterplay a decent player knows). EXPERT_OFF
 * (comma-separated ExpertFlags, e.g. lookAway,jumpSeeds) switches some of
 * its behaviours off, to measure what each one changes.
 *
 * RR_SKILL_OFF (comma-separated champion:skill ids, e.g.
 * voltkit:lightning-rod) switches skills off for a skill audit: each gets a
 * kind no bot chooses, so it is never cast (docs/balance-overhaul.md, "Live
 * Wire replaces Spark Trail": a long cooldown still lets it be cast once).
 *
 * RR_RITE (a PvP rite's id) gives that rite to its champion from the first
 * round, to measure the rite itself; RR_RITE_SET (JSON, e.g. {"damage":13})
 * tries other numbers for it.
 */
import { readFileSync, writeFileSync } from "node:fs";
import {
  CHARACTERS,
  FIGHTER_IDS,
  RITE_BY_ID,
  type CharacterId,
} from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import {
  BALANCE_PROFILES,
  BotBrain,
  EXPERT_FLAGS,
  type BotLevel,
} from "../../apps/server/src/bot.ts";
import { applyFactors } from "./factors.ts";

const [file, shard, shards, games, diff, out] = [
  process.argv[2],
  +process.argv[3],
  +process.argv[4],
  +process.argv[5],
  process.argv[6] as BotLevel,
  process.argv[7],
];

// BOT_OVERRIDE='{"hard":{"rest":0.34}}' changes bot profiles for this run
// (to find out which profile setting moves which champion).
for (const [d, o] of Object.entries(
  JSON.parse(process.env.BOT_OVERRIDE ?? "{}") as Record<string, object>,
))
  Object.assign(BALANCE_PROFILES[d as BotLevel], o);
if (!(diff in BALANCE_PROFILES)) throw new Error(`unknown bot level ${diff}`);
for (const flag of process.env.EXPERT_OFF?.split(",").filter(Boolean) ?? []) {
  if (!EXPERT_FLAGS.includes(flag as never))
    throw new Error(`unknown expert flag ${flag}`);
  BALANCE_PROFILES.expert.expert![flag as (typeof EXPERT_FLAGS)[number]] =
    false;
}

for (const pair of process.env.RR_SKILL_OFF?.split(",").filter(Boolean) ?? []) {
  const [who, skillId] = pair.split(":");
  const skill = CHARACTERS[who as CharacterId]?.skills.find(
    (s) => s.id === skillId,
  );
  if (!skill) throw new Error(`unknown skill ${pair}`);
  skill.kind = "none" as never;
}

const heldRite = process.env.RR_RITE ? RITE_BY_ID[process.env.RR_RITE] : null;
if (heldRite === undefined)
  throw new Error(`unknown rite ${process.env.RR_RITE}`);
if (heldRite)
  heldRite.set = {
    ...heldRite.set,
    ...JSON.parse(process.env.RR_RITE_SET ?? "{}"),
  };

const ids: string[] = [...FIGHTER_IDS];
applyFactors(file === "-" ? {} : JSON.parse(readFileSync(file, "utf8")));

// With RR_COURTS=1 each row also names the court it was played on.
const rows: [string, string, string | null, string?][] = [];
const only = process.env.RR_ONLY?.split(",");
const pin = process.env.RR_COURT;
// Pairings are numbered over the whole roster (k, which seeds the matches)
// whatever RR_ONLY leaves out; shards split the pairings actually played.
let k = 0,
  played = 0;
for (let i = 0; i < ids.length; i++)
  for (let j = i + 1; j < ids.length; j++, k++) {
    if (only && !only.includes(ids[i]) && !only.includes(ids[j])) continue;
    if (played++ % shards !== shard) continue;
    for (let g = 0; g < games; g++) {
      // Alternate sides so the spawn side never decides a matchup.
      const [a, b] = g % 2 ? [ids[j], ids[i]] : [ids[i], ids[j]];
      const seed = +(process.env.RR_SEED ?? 5000) + k * 97 + g;
      // RR_COURT=<id> redraws the room (its own seed) until it plays that court.
      let arena: Arena;
      for (let draw = 0; ; draw++) {
        arena = new Arena(draw ? `balance${seed}-${draw}` : `balance${seed}`);
        // RR_COURTS=1: a random court and the spawn zones each match, as
        // real rooms play (simulation.ts start(), spawns.ts).
        if (process.env.RR_COURTS === "1" || pin) arena.rotateArenas = true;
        arena.add("A", "A", a as never);
        arena.add("B", "B", b as never);
        arena.bots.set("A", new BotBrain("A", diff, seed));
        arena.bots.set("B", new BotBrain("B", diff, seed * 7 + 3));
        arena.start();
        if (!pin || arena.arenaId === pin) break;
      }
      for (const p of arena.players)
        if (p.character === heldRite?.fighter) p.rites = [heldRite.id];
      arena.acknowledgeInstructions("A");
      // Twelve minutes at 30 Hz; unfinished matches count for neither side.
      for (let t = 0; t < 30 * 60 * 12 && arena.phase !== "finished"; t++)
        arena.tick();
      const winner =
        arena.phase === "finished" ? (arena.winner === "A" ? a : b) : null;
      rows.push(
        arena.rotateArenas ? [a, b, winner, arena.arenaId] : [a, b, winner],
      );
    }
  }
writeFileSync(out, JSON.stringify(rows));
