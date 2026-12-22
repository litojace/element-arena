/**
 * How long duels last: bot round robin on the real server Arena, one row per
 * match with the seconds of play in each round (countdowns and rite picks
 * left out), for the round and match lengths in docs/balance-notes.md
 * ("Longer rounds").
 *
 *   npx tsx scripts/balance/round-length.ts <shard> <shards> <games> <expert|hard|normal|easy> <out.json>
 *
 * Rows: [a, b, winner | null, [seconds of each round]]. The same pairings and
 * seeds as round-robin.ts (RR_SEED, default 5000), so its win rates can be
 * read from the same rows. RR_COURTS=1 plays a random court each match, as
 * real rooms do; EXPERT_OFF (e.g. lookAhead) switches expert behaviours off.
 */
import { writeFileSync } from "node:fs";
import { FIGHTER_IDS, RULES } from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import {
  BALANCE_PROFILES,
  BotBrain,
  EXPERT_FLAGS,
  type BotLevel,
} from "../../apps/server/src/bot.ts";

const [shard, shards, games, diff, out] = [
  +process.argv[2],
  +process.argv[3],
  +process.argv[4],
  process.argv[5] as BotLevel,
  process.argv[6],
];
if (!(diff in BALANCE_PROFILES)) throw new Error(`unknown bot level ${diff}`);
for (const flag of process.env.EXPERT_OFF?.split(",").filter(Boolean) ?? []) {
  if (!EXPERT_FLAGS.includes(flag as never))
    throw new Error(`unknown expert flag ${flag}`);
  BALANCE_PROFILES.expert.expert![flag as (typeof EXPERT_FLAGS)[number]] =
    false;
}

const ids: string[] = [...FIGHTER_IDS];
const rows: [string, string, string | null, number[]][] = [];
// A match is cut off after 12 minutes of ticks (best of five, each round
// at most roundSeconds): its winner is null.
const cap = RULES.tick * 60 * 12;
let k = 0;
for (let i = 0; i < ids.length; i++)
  for (let j = i + 1; j < ids.length; j++, k++) {
    if (k % shards !== shard) continue;
    for (let g = 0; g < games; g++) {
      const [a, b] = g % 2 ? [ids[j], ids[i]] : [ids[i], ids[j]];
      const seed = +(process.env.RR_SEED ?? 5000) + k * 97 + g;
      const arena = new Arena(`balance${seed}`);
      if (process.env.RR_COURTS === "1") arena.rotateArenas = true;
      arena.add("A", "A", a as never);
      arena.add("B", "B", b as never);
      arena.bots.set("A", new BotBrain("A", diff, seed));
      arena.bots.set("B", new BotBrain("B", diff, seed * 7 + 3));
      arena.start();
      arena.acknowledgeInstructions("A");
      const rounds: number[] = [];
      let cur = 0;
      for (let t = 0; t < cap && arena.phase !== "finished"; t++) {
        const before = arena.phase;
        arena.tick();
        if (before === "playing") cur += 1 / RULES.tick;
        if (before === "playing" && arena.phase !== "playing") {
          rounds.push(+cur.toFixed(1));
          cur = 0;
        }
      }
      const winner =
        arena.phase === "finished" ? (arena.winner === "A" ? a : b) : null;
      rows.push([a, b, winner, rounds]);
    }
  }
writeFileSync(out, JSON.stringify(rows));
