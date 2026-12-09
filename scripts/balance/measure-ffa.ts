/**
 * Measure free-for-all balance with bots: each champion's win rate (with its
 * standard error), damage dealt and taken per second while alive and share of
 * alive time with an enemy in basic-attack reach, at each bot level (Hard and
 * Normal by default), and how long a full-health champion lasts (health ÷
 * damage taken per second alive). With --mode teams it measures 2v2 instead
 * (win rates only: teams-worker.ts keeps no per-fighter stats).
 *
 *   npx tsx scripts/balance/measure-ffa.ts <matchesPerDifficulty> [options]
 *
 *   --players <n>    4 (default) or 3; 2 with --mode duel
 *   --mode <m>       ffa (default), teams (2v2) or duel (same numbers in
 *                    duels, to compare)
 *   --factors <f>    factors JSON to measure (default: the mode's table as
 *                    shipped: FFA_TUNING, FFA_THREE_TUNING with three
 *                    players, or TEAM_TUNING)
 *   --levels <a,b>   bot levels (default hard,normal); "expert" is the
 *                    balance-only bot, with EXPERT_OFF and RR_COURTS passed
 *                    through to the workers as in round-robin.ts
 *   --seed <s>       FFA_SEED / TEAMS_SEED for the line-ups (default 4242 / 2024)
 *   --shards <n>     parallel processes per difficulty (default 4)
 *   --out <dir>      where shard files and the summary go (default balance-out/ffa-measure)
 *
 * The fair win rate is 1 / players (25% with four, 33% with three), 50% in
 * 2v2. ±SE is the standard error of the levels' average win rate.
 */
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  CHARACTERS,
  FFA_THREE_TUNING,
  FFA_TUNING,
  FIGHTER_IDS,
  TEAM_TUNING,
  type CharacterId,
} from "../../packages/shared/src/index.ts";

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const matches = +args[0];
if (!matches) {
  console.error(
    "usage: measure-ffa.ts <matchesPerDifficulty> [--players n] [--mode ffa|teams|duel] [--factors f] [--levels a,b] [--seed s] [--shards n] [--out dir]",
  );
  process.exit(1);
}
const mode = opt("--mode") ?? "ffa";
const teams = mode === "teams";
const players = +(opt("--players") ?? (mode === "duel" ? 2 : 4));
const shards = +(opt("--shards") ?? 4);
const out = opt("--out") ?? "balance-out/ffa-measure";
mkdirSync(out, { recursive: true });
let factorsFile = opt("--factors");
if (!factorsFile) {
  factorsFile = join(out, "factors.json");
  writeFileSync(
    factorsFile,
    JSON.stringify(
      Object.fromEntries(
        FIGHTER_IDS.map((id) => [
          id,
          (teams ? TEAM_TUNING : players < 4 ? FFA_THREE_TUNING : FFA_TUNING)[
            id
          ] ?? 1,
        ]),
      ),
    ),
  );
}
const factors: Record<string, number> = JSON.parse(
  readFileSync(factorsFile, "utf8"),
);
const env = opt("--seed")
  ? { ...process.env, [teams ? "TEAMS_SEED" : "FFA_SEED"]: opt("--seed") }
  : process.env;
const run = (cmd: string[]) =>
  new Promise<void>((resolve, reject) => {
    const child = spawn("npx", ["tsx", ...cmd], { stdio: "inherit", env });
    child.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`${cmd.join(" ")}: ${code}`)),
    );
  });

type Row = {
  picks: string[];
  winner: number | null;
  stats: [number, number, number, number][];
};
type Tally = {
  games: number;
  wins: number;
  dealt: number;
  taken: number;
  alive: number;
  reach: number;
};
const fair = teams ? 50 : 100 / players;
const result: Record<string, Record<string, Tally>> = {};
let draws = 0;
const difficulties = (opt("--levels") ?? "hard,normal").split(",");
await Promise.all(
  difficulties.flatMap((difficulty) =>
    Array.from({ length: shards }, (_, s) =>
      run(
        teams
          ? [
              "scripts/balance/teams-worker.ts",
              factorsFile!,
              String(s),
              String(shards),
              String(matches),
              difficulty,
              join(out, `${difficulty}-${s}.json`),
            ]
          : [
              "scripts/balance/ffa-worker.ts",
              factorsFile!,
              String(s),
              String(shards),
              String(matches),
              difficulty,
              join(out, `${difficulty}-${s}.json`),
              String(players),
              mode,
            ],
      ),
    ),
  ),
);
// A 2v2 row ([blue], [red], winner team) as an FFA row with no stats: each
// fighter wins when its team does.
const asRow = (r: Row | [string[], string[], number | null]): Row =>
  Array.isArray(r)
    ? {
        picks: [...r[0], ...r[1]],
        winner: r[2],
        stats: [],
      }
    : r;
for (const difficulty of difficulties)
  for (let s = 0; s < shards; s++)
    for (const row of (
      JSON.parse(
        readFileSync(join(out, `${difficulty}-${s}.json`), "utf8"),
      ) as (Row | [string[], string[], number | null])[]
    ).map(asRow)) {
      if (row.winner === null) {
        draws++;
        continue;
      }
      row.picks.forEach((id, i) => {
        const t = ((result[id] ??= {})[difficulty] ??= {
          games: 0,
          wins: 0,
          dealt: 0,
          taken: 0,
          alive: 0,
          reach: 0,
        });
        t.games++;
        // In 2v2 the first two picks are blue (team 0), the last two red.
        t.wins += (teams ? +(i >= 2) === row.winner : row.winner === i) ? 1 : 0;
        const st = row.stats[i];
        if (!st) return;
        t.dealt += st[0];
        t.alive += st[1];
        t.reach += st[2];
        t.taken += st[3] ?? 0;
      });
    }
const rate = (t: Tally) => (100 * t.wins) / Math.max(1, t.games);
const se = (t: Tally) => {
  const p = t.wins / Math.max(1, t.games);
  return 100 * Math.sqrt((p * (1 - p)) / Math.max(1, t.games));
};
const summary = FIGHTER_IDS.map((id) => {
  const empty: Tally = {
    games: 0,
    wins: 0,
    dealt: 0,
    taken: 0,
    alive: 0,
    reach: 0,
  };
  const ts = difficulties.map((d) => result[id]?.[d] ?? empty);
  const sum = (k: keyof Tally) => ts.reduce((a, t) => a + t[k], 0);
  const alive = Math.max(1e-9, sum("alive"));
  return {
    id,
    rates: Object.fromEntries(
      difficulties.map((d, i) => [d, +rate(ts[i]).toFixed(1)]),
    ),
    avg: +(ts.reduce((a, t) => a + rate(t), 0) / ts.length).toFixed(1),
    // SE of the mean of independent rates.
    se: +(
      Math.sqrt(ts.reduce((a, t) => a + se(t) ** 2, 0)) / ts.length
    ).toFixed(1),
    games: sum("games"),
    dps: +(sum("dealt") / alive).toFixed(2),
    taken: +(sum("taken") / alive).toFixed(2),
    reach: +((100 * sum("reach")) / alive).toFixed(1),
    // Seconds of fighting a full-health champion lasts: its health (with
    // its factor in a free-for-all) over damage taken per second alive.
    lasts: +(
      (CHARACTERS[id as CharacterId].health *
        (mode === "ffa" ? (factors[id] ?? 1) : 1)) /
      (sum("taken") / alive)
    ).toFixed(1),
  };
}).sort((a, b) => b.avg - a.avg);
console.log(
  `${mode} with ${players} players, ${matches} matches per difficulty (${draws} unfinished), fair win rate ${fair.toFixed(1)}%`,
);
console.log(
  `champion    win%   ±SE  (${difficulties.join(" / ")})  games${teams ? "" : "  dealt/s  taken/s  lasts(s)  reach%"}`,
);
for (const r of summary)
  console.log(
    `${r.id.padEnd(10)} ${r.avg.toFixed(1).padStart(5)} ±${r.se.toFixed(1)}  (${difficulties.map((d) => r.rates[d].toFixed(1).padStart(4)).join(" / ")})  ${String(r.games).padStart(5)}` +
      (teams
        ? ""
        : `  ${r.dps.toFixed(2).padStart(7)}  ${r.taken.toFixed(2).padStart(7)}  ${r.lasts.toFixed(1).padStart(8)}  ${r.reach.toFixed(1).padStart(6)}`),
  );
writeFileSync(
  join(out, "summary.json"),
  JSON.stringify({ mode, players, matches, draws, fair, summary }, null, 1),
);
