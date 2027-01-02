/**
 * The rows story-stages.ts kept (STORY_ROWS), pooled into one table: a line a
 * stage and a group of columns for each level and share of the foes' damage
 * played. A win's time, health left and lowest health are its middle one;
 * "no scratch" is the share of wins whose health never went under 90%, and
 * "3 stars" the share of all goes that earned the three at once.
 *
 *   npx tsx scripts/balance/story-table.ts <rows file…>
 */
import { readFileSync } from "node:fs";
import type { StoryStageRow } from "./story-rows.ts";

const rows = process.argv
  .slice(2)
  .flatMap((file) => readFileSync(file, "utf8").trim().split("\n"))
  .map((line) => JSON.parse(line) as StoryStageRow);
const middle = (list: number[]) =>
  [...list].sort((a, b) => a - b)[list.length >> 1];
const groups = new Map<string, StoryStageRow>();
for (const row of rows) {
  const id = `${row.stage}|${row.level}${row.encore ? " encore" : ""} ×${row.foeDamage}`;
  const pooled = groups.get(id);
  if (!pooled) {
    groups.set(id, structuredClone(row));
    continue;
  }
  pooled.games += row.games;
  pooled.wins += row.wins;
  pooled.allStars += row.allStars;
  for (const list of ["seconds", "left", "low"] as const)
    pooled[list].push(...row[list]);
}
const unique = (at: 0 | 1) => [
  ...new Set([...groups.keys()].map((id) => id.split("|")[at]!)),
];
const runs = unique(1).sort();
const line = (cells: string[]) => console.log(`| ${cells.join(" | ")} |`);
line(["Stage", "Kind", ...runs]);
line(["---", "---", ...runs.map(() => "---")]);
const pct = (n: number, of: number) =>
  of ? `${Math.round((100 * n) / of)}%` : "-";
for (const stage of unique(0).sort()) {
  const cells = runs.map((run) => {
    const r = groups.get(`${stage}|${run}`);
    if (!r) return "";
    if (!r.wins) return `0% of ${r.games}`;
    const unhurt = r.low.filter((n) => n >= 90).length;
    return `${pct(r.wins, r.games)} of ${r.games}, ${middle(r.seconds)} s, left ${middle(r.left)}%, low ${middle(r.low)}%, no scratch ${pct(unhurt, r.wins)}, 3 stars ${pct(r.allStars, r.games)}`;
  });
  const kind = rows.find((r) => r.stage === stage)!.kind;
  line([stage, kind, ...cells]);
}
