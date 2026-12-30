/**
 * Why climbs end, and what the cards do, from the files spire-climb.ts wrote:
 *
 *   npx tsx scripts/balance/spire-climb-why.ts <climbs.jsonl,…>
 *
 * For each level, party and zone: the attacks behind each fall to the boss
 * (share of the health lost and of the last blows in the 30 seconds before
 * it), how much health the boss had left when the climb ended there, and how
 * often a climb that reached the boss held a pair. Then, over all of them, how
 * much more often a climb was won with each card than without it; only climbs
 * picked at random (SPIRE_CLIMB_PICKS=random) answer that one fairly.
 */
import { readFileSync } from "node:fs";
import {
  SPIRE_BLESSINGS,
  SPIRE_BLESSING_IDS,
  spireZoneTop,
} from "../../packages/shared/src/spire.ts";
import {
  SPIRE_PAIRS,
  holdsPair,
} from "../../packages/shared/src/spire-rares.ts";
import type { Climb } from "./spire-climb-data";

const climbs = (process.argv[2] ?? "")
  .split(",")
  .filter(Boolean)
  .flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean))
  .map((line) => JSON.parse(line) as Climb);
if (!climbs.length)
  throw new Error("usage: spire-climb-why.ts <climbs.jsonl,…>");
const pct = (n: number, of: number) =>
  of ? `${Math.round((100 * n) / of)}%` : "–";

for (const [name, group] of Map.groupBy(
  climbs,
  (c) => `${c.level}, party of ${c.size}, zone ${c.zone} from floor ${c.from}`,
)) {
  const top = spireZoneTop(group[0].zone),
    there = group.filter((c) => c.best >= top - 1),
    lost = there.filter((c) => !c.won),
    left = lost.map((c) => c.bossLeft?.at(-1) ?? 1).sort((a, b) => a - b),
    hands = there.flatMap((c) => Object.values(c.blessings)),
    paired = hands.filter((h) => SPIRE_PAIRS.some((p) => holdsPair(h, p.id)));
  console.log(`\n### ${name}: ${group.length} climbs`);
  console.log(
    `Reached the boss ${there.length}, beat it ${there.length - lost.length} (${pct(there.length - lost.length, group.length)} of climbs). ` +
      `Boss's health when the climb ended there: middle ${pct(left[left.length >> 1] ?? 0, 1)}, under 35% in ${pct(left.filter((n) => n < 0.35).length, left.length)}. ` +
      `Held a pair at the boss: ${pct(paired.length, hands.length)}.`,
  );
  const falls = group.flatMap((c) =>
      (c.falls ?? []).filter((f) => f.floor === top),
    ),
    by = new Map<
      string,
      {
        lost: number;
        hits: number;
        falls: number;
        crowded: number;
        warned: number;
      }
    >();
  for (const f of falls)
    for (const [what, b] of Object.entries(f.by)) {
      const t = by.get(what) ?? {
        lost: 0,
        hits: 0,
        falls: 0,
        crowded: 0,
        warned: Infinity,
      };
      t.lost += b.lost;
      t.hits += b.hits;
      t.falls += b.falls;
      t.crowded += b.crowded;
      t.warned = Math.min(t.warned, b.warned ?? Infinity);
      by.set(what, t);
    }
  const all = [...by.values()],
    sum = (k: "lost" | "falls") => all.reduce((n, t) => n + t[k], 0);
  console.log(
    `\n| ${falls.length} falls to the boss | health lost | last blows | hits a fall | one hit takes | while another warning is out | shortest warning |`,
  );
  console.log("|---|---|---|---|---|---|---|");
  for (const [what, t] of [...by]
    .sort((a, b) => b[1].lost - a[1].lost)
    .slice(0, 10))
    console.log(
      `| ${what} | ${pct(t.lost, sum("lost"))} | ${pct(t.falls, sum("falls"))} | ${(t.hits / falls.length).toFixed(1)} | ${pct(t.lost, t.hits)} | ${pct(t.crowded, t.hits)} | ${t.warned === Infinity ? "–" : `${t.warned.toFixed(2)} s`} |`,
    );
}

console.log(
  "\n| card | climbs that held it | won with it | won without it | difference |\n|---|---|---|---|---|",
);
const rows = SPIRE_BLESSING_IDS.map((id) => {
  const seats = climbs.flatMap((c) =>
      Object.values(c.blessings).map((hand) => ({
        held: !!hand[id],
        won: c.won,
      })),
    ),
    held = seats.filter((s) => s.held),
    not = seats.filter((s) => !s.held),
    rate = (s: typeof seats) =>
      s.length ? s.filter((x) => x.won).length / s.length : NaN;
  const error = Math.sqrt(
    (rate(held) * (1 - rate(held))) / held.length +
      (rate(not) * (1 - rate(not))) / not.length,
  );
  return { id, held, not, rate, gain: rate(held) - rate(not), error };
}).filter((r) => r.held.length);
for (const r of rows.sort((a, b) => b.gain - a.gain))
  console.log(
    `| ${SPIRE_BLESSINGS[r.id].name}${SPIRE_BLESSINGS[r.id].rare ? " (golden)" : ""} | ${pct(r.held.length, r.held.length + r.not.length)} | ${pct(r.rate(r.held), 1)} | ${pct(r.rate(r.not), 1)} | ${r.gain >= 0 ? "+" : ""}${Math.round(100 * r.gain)}±${Math.round(100 * r.error)} |`,
  );
