/**
 * Calibrates the human-like measuring bot (HUMAN_PROFILE in
 * apps/server/src/bot.ts) against real duels of people against the Hard
 * bot: the same champion pairs (docs/balance-runs/human-vs-hard-duels.json,
 * aggregates only, no players), a bot level on the person's side against
 * Hard on the bot's, on random courts. Prints the person side's win rate and
 * each side's damage per round, next to the real ones.
 *
 *   npx tsx scripts/balance/human-calibrate.ts <level> <games per duel> [shard shards out.json]
 *   npx tsx scripts/balance/human-calibrate.ts --sum <files...>
 *
 * HUMAN_PERCEIVE (JSON, e.g. {"near":0.9,"far":0.4}) overrides the human
 * level's perception for the run, to search for its numbers. EXPERT_OFF
 * switches expert behaviours off, as in round-robin.ts.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { RULES } from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import {
  BALANCE_PROFILES,
  BotBrain,
  EXPERT_FLAGS,
  type BotLevel,
} from "../../apps/server/src/bot.ts";

const real = JSON.parse(
  readFileSync(
    new URL(
      "../../docs/balance-runs/human-vs-hard-duels.json",
      import.meta.url,
    ),
    "utf8",
  ),
) as {
  personWinPct: number;
  personDealtPerRound: number;
  botDealtPerRound: number;
  pairs: [string, string, number][];
};
type Tally = {
  n: number;
  won: number;
  rounds: number;
  dealt: number;
  taken: number;
};

function report(t: Tally) {
  const pct = (100 * t.won) / t.n;
  const se = 100 * Math.sqrt(((pct / 100) * (1 - pct / 100)) / t.n);
  console.log(
    `person side wins ${pct.toFixed(1)}% ±${se.toFixed(1)} (real ${real.personWinPct}%), ` +
      `deals ${(t.dealt / t.rounds).toFixed(1)}/round (real ${real.personDealtPerRound}), ` +
      `takes ${(t.taken / t.rounds).toFixed(1)}/round (real ${real.botDealtPerRound}); ${t.n} duels`,
  );
}

if (process.argv[2] === "--sum") {
  const t: Tally = { n: 0, won: 0, rounds: 0, dealt: 0, taken: 0 };
  for (const f of process.argv.slice(3)) {
    const o = JSON.parse(readFileSync(f, "utf8")) as Tally;
    for (const k of Object.keys(t) as (keyof Tally)[]) t[k] += o[k];
  }
  report(t);
  process.exit(0);
}

const [level, games, shard, shards, out] = [
  process.argv[2] as BotLevel,
  +process.argv[3],
  +(process.argv[4] ?? 0),
  +(process.argv[5] ?? 1),
  process.argv[6],
];
if (!(level in BALANCE_PROFILES)) throw new Error(`unknown bot level ${level}`);
for (const flag of process.env.EXPERT_OFF?.split(",").filter(Boolean) ?? []) {
  if (!EXPERT_FLAGS.includes(flag as never))
    throw new Error(`unknown expert flag ${flag}`);
  BALANCE_PROFILES.expert.expert![flag as (typeof EXPERT_FLAGS)[number]] =
    false;
}
if (process.env.HUMAN_PERCEIVE)
  Object.assign(
    BALANCE_PROFILES.human.perceive!,
    JSON.parse(process.env.HUMAN_PERCEIVE),
  );

const t: Tally = { n: 0, won: 0, rounds: 0, dealt: 0, taken: 0 };
let k = 0;
for (const [person, bot, count] of real.pairs)
  for (let c = 0; c < count * games; c++, k++) {
    if (k % shards !== shard) continue;
    // Sides alternate, so the spawn side never decides it.
    const swap = k % 2 === 1;
    const seed = 9100 + k * 31;
    const arena = new Arena(`human-cal${seed}`);
    arena.rotateArenas = true;
    const [a, b] = swap ? [bot, person] : [person, bot];
    arena.add("A", "A", a as never);
    arena.add("B", "B", b as never);
    const [pid, bid] = swap ? ["B", "A"] : ["A", "B"];
    arena.bots.set(pid, new BotBrain(pid, level, seed));
    arena.bots.set(bid, new BotBrain(bid, "hard", seed * 7 + 3));
    arena.start();
    arena.acknowledgeInstructions("A");
    let rounds = 0;
    for (
      let i = 0;
      i < RULES.tick * 60 * 12 && arena.phase !== "finished";
      i++
    ) {
      const before = arena.phase;
      arena.tick();
      if (before === "playing" && arena.phase !== "playing") rounds++;
    }
    if (arena.phase !== "finished") continue;
    const p = arena.players.find((q) => q.id === pid)!,
      o = arena.players.find((q) => q.id === bid)!;
    t.n++;
    if (arena.winner === pid) t.won++;
    t.rounds += rounds;
    t.dealt += p.stats.dealt ?? 0;
    t.taken += o.stats.dealt ?? 0;
  }
if (out) writeFileSync(out, JSON.stringify(t));
else report(t);
