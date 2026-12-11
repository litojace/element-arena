// Pool measure-ffa chunks: node agg.mjs <dirA> [<dirB> ...] -- label
// Prints per-level win % per champion (wins / games pooled), mean of levels,
// RMS from fair, and the close-range champions' mean (reach under 50%).
import { readFileSync, readdirSync, existsSync } from "node:fs";
const args = process.argv.slice(2);
const dirs = args.filter((a) => existsSync(`${a}/summary.json`));
const levels = ["expert", "hard", "human"];
const wins = {}, games = {}, reach = {};
let players = 4, matches = 0;
for (const d of dirs) {
  const sum = JSON.parse(readFileSync(`${d}/summary.json`));
  players = sum.players;
  for (const r of sum.summary) (reach[r.id] ??= []).push(r.reach);
  for (const l of levels) {
    const f = `${d}/${l}-0.json`;
    if (!existsSync(f)) continue;
    const ms = JSON.parse(readFileSync(f));
    if (l === "expert") matches += ms.length;
    for (const m of ms)
      m.picks.forEach((c, i) => {
        games[l] ??= {}; wins[l] ??= {};
        games[l][c] = (games[l][c] ?? 0) + 1;
        if (m.winner === i) wins[l][c] = (wins[l][c] ?? 0) + 1;
      });
  }
}
const fair = 100 / players;
const ids = Object.keys(games.expert);
const rate = (l, c) => (100 * (wins[l][c] ?? 0)) / games[l][c];
const rows = ids.map((c) => {
  const r = Object.fromEntries(levels.filter((l) => games[l]).map((l) => [l, rate(l, c)]));
  const eh = (r.expert + r.hard) / 2;
  const rc = reach[c].reduce((a, b) => a + b, 0) / reach[c].length;
  return { c, ...r, eh, rc };
}).sort((a, b) => b.eh - a.eh);
const rms = (k) => Math.sqrt(rows.reduce((s, r) => s + (r[k] - fair) ** 2, 0) / rows.length);
const close = rows.filter((r) => r.rc < 50);
const mean = (k, rs) => rs.reduce((s, r) => s + r[k], 0) / rs.length;
console.log(`${dirs.length} chunks, ${matches} matches a level, fair ${fair.toFixed(1)}%`);
console.log("champion     expert   hard  human  | exp+hard");
for (const r of rows)
  console.log(`${r.c.padEnd(11)} ${r.expert.toFixed(1).padStart(6)} ${r.hard.toFixed(1).padStart(6)} ${(r.human ?? NaN).toFixed(1).padStart(6)}  | ${r.eh.toFixed(1).padStart(5)}${r.rc < 50 ? "  close" : ""}`);
for (const k of ["expert", "hard", "human", "eh"])
  console.log(`${k.padEnd(7)} RMS ${rms(k).toFixed(2)}  close-range mean ${mean(k, close).toFixed(1)}  range ${Math.min(...rows.map((r) => r[k])).toFixed(1)}-${Math.max(...rows.map((r) => r[k])).toFixed(1)}`);
console.log("close-range:", close.map((r) => r.c).join(","));
