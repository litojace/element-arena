/**
 * What the challenges measured by spire-weekly.ts say, by rule, by zone and
 * in all: the share that finish, minutes of play for those that do, how many
 * needed the second try and where the others ended.
 *
 *   npx tsx scripts/balance/spire-weekly-report.ts <files.jsonl,…>
 */
import { readFileSync } from "node:fs";
import type { WeeklyClimb } from "./spire-weekly-data";

const climbs = (process.argv[2] ?? "")
  .split(",")
  .filter(Boolean)
  .flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean))
  .map((line) => JSON.parse(line) as WeeklyClimb);
if (!climbs.length)
  throw new Error("usage: spire-weekly-report.ts <files.jsonl,…>");

const percent = (list: WeeklyClimb[], is: (c: WeeklyClimb) => boolean) =>
  Math.round((100 * list.filter(is).length) / list.length);
const minutes = (list: WeeklyClimb[], of: (c: WeeklyClimb) => number) => {
  const sorted = list.map(of).sort((a, b) => a - b);
  return sorted.length
    ? (sorted[Math.floor(sorted.length / 2)] / 60).toFixed(1)
    : "–";
};
const row = (name: string, list: WeeklyClimb[]) => {
  const won = list.filter((c) => c.won),
    p = won.length / list.length,
    error = Math.round(100 * Math.sqrt((p * (1 - p)) / list.length));
  return [
    name,
    list.length,
    `${Math.round(100 * p)}±${error}%`,
    `${minutes(won, (c) => c.seconds)} (${minutes(won, (c) => c.whole)})`,
    `${percent(list, (c) => c.secondTry !== undefined)}%`,
    `${percent(list, (c) => c.timeUp)}%`,
    [1, 2, 3, 4, 5]
      .map((n) => percent(list, (c) => !c.won && c.cleared === n - 1))
      .join("/"),
  ].join(" | ");
};
for (const [set, mine] of Map.groupBy(
  climbs,
  (c) => `${c.level}, ${c.difficulty}, party of ${c.size}`,
)) {
  console.log(
    `\n${set}\n\n| | climbs | finished | min (with breaks) | second try | time up | ended on 1/2/3/4/5 (%) |\n|---|---|---|---|---|---|---|`,
  );
  for (const [rule, list] of Map.groupBy(mine, (c) => c.rule))
    console.log(`| ${row(rule, list)} |`);
  for (const [zone, list] of [...Map.groupBy(mine, (c) => c.zone)].sort(
    ([a], [b]) => a - b,
  ))
    console.log(`| ${row(`zone ${zone}`, list)} |`);
  console.log(`| ${row("all", mine)} |`);
}
