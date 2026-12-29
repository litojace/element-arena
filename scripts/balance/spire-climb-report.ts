/**
 * What the climbs measured by spire-climb.ts say: for each level, party size
 * and zone, the share of climbs that reach and beat the zone's elite and boss,
 * with the floor most climbs end on. Given a second set of files, the share is
 * shown before → after.
 *
 *   npx tsx scripts/balance/spire-climb-report.ts <before.jsonl,…> [after.jsonl,…]
 *
 * With both sets, only the climbs measured in both are counted (same level,
 * zone, party and seed), so the change is what moves. The ± beside a share is
 * its standard error in points.
 */
import { readFileSync } from "node:fs";
import {
  SPIRE_FLOORS,
  spireZoneStart,
  spireZoneTop,
} from "../../packages/shared/src/spire.ts";
import { climbKey, type Climb } from "./spire-climb-data";

const read = (files = "") =>
  new Map(
    files
      .split(",")
      .filter(Boolean)
      .flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean))
      .map((line) => JSON.parse(line) as Climb)
      .map((c) => [climbKey(c), c]),
  );
const before = read(process.argv[2]),
  after = read(process.argv[3]);
if (!before.size)
  throw new Error("usage: spire-climb-report.ts <before files> [after files]");

const eliteOf = (zone: number) => {
  for (let f = spireZoneStart(zone); f <= spireZoneTop(zone); f++)
    if (SPIRE_FLOORS[f]?.kind === "elite") return f;
  throw new Error(`zone ${zone} has no elite floor`);
};
const share = (climbs: Climb[], floor: number) => {
  const p = climbs.filter((c) => c.best >= floor).length / climbs.length,
    error = Math.sqrt((p * (1 - p)) / climbs.length);
  return `${Math.round(100 * p)}±${Math.round(100 * error)}`;
};
/** The floors the most climbs were lost on. */
const lostOn = (climbs: Climb[]) => {
  const n = new Map<number, number>();
  for (const c of climbs) if (!c.won) n.set(c.ended, (n.get(c.ended) ?? 0) + 1);
  return [...n]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([f, k]) => `${f}:${Math.round((100 * k) / climbs.length)}%`)
    .join(" ");
};

const keys = [...before.keys()].filter((k) => !after.size || after.has(k)),
  groups = Map.groupBy(keys, (k) => {
    const c = before.get(k)!;
    return [c.level, c.size, c.zone, c.from].join("|");
  });
console.log(
  "| bots | party | zone | climbs | reach elite | beat elite | reach boss | beat boss | time up | lost on (before) |",
);
console.log("|---|---|---|---|---|---|---|---|---|---|");
for (const [name, group] of [...groups].sort(([a], [b]) => (a < b ? -1 : 1))) {
  const [level, size, zone, from] = name.split("|"),
    old = group.map((k) => before.get(k)!),
    now = after.size ? group.map((k) => after.get(k)!) : undefined,
    elite = eliteOf(+zone),
    top = spireZoneTop(+zone);
  const cell = (floor: number) =>
    floor < +from
      ? "–"
      : share(old, floor) + (now ? ` → ${share(now, floor)}` : "");
  const late = (climbs: Climb[]) =>
    `${Math.round((100 * climbs.filter((c) => c.timeUp).length) / climbs.length)}%`;
  console.log(
    `| ${level} | ${size} | ${zone}${+from > spireZoneStart(+zone) ? ` from ${from}` : ""} | ${group.length} | ${cell(elite - 1)} | ${cell(elite)} | ${cell(top - 1)} | ${cell(top)} | ${late(old)}${now ? ` → ${late(now)}` : ""} | ${lostOn(old)} |`,
  );
}
