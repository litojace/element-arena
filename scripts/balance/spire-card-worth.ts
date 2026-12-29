/**
 * What one card is worth, from climbs played with it and without it
 * (spire-climb.ts, SPIRE_CLIMB_HOLD):
 *
 *   npx tsx scripts/balance/spire-card-worth.ts <without.jsonl> <with.jsonl>...
 *
 * Climbs are matched by zone, party and seed. Beside the climbs won it prints
 * how far they got: a climb won counts 1, one lost to the boss the share of
 * the boss's health that was gone, any other 0. That moves less by luck.
 */
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { climbKey, type Climb } from "./spire-climb-data";

const read = (file: string) =>
  readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as Climb);
const won = (c: Climb) => (c.won ? 1 : 0);
const progress = (c: Climb) =>
  c.won ? 1 : c.bossLeft?.length ? 1 - c.bossLeft.at(-1)! : 0;

const [base, ...others] = process.argv.slice(2);
if (!base || !others.length)
  throw new Error("usage: spire-card-worth.ts <without.jsonl> <with.jsonl>...");
const without = new Map(read(base).map((c) => [climbKey(c), c]));
/** The middle of the differences and its standard error, in points. */
function worth(pairs: [Climb, Climb][], of: (c: Climb) => number) {
  const d = pairs.map(([was, now]) => 100 * (of(now) - of(was))),
    mean = d.reduce((n, v) => n + v, 0) / d.length,
    spread = d.reduce((n, v) => n + (v - mean) ** 2, 0) / (d.length - 1);
  return `${mean >= 0 ? "+" : ""}${mean.toFixed(1)}±${Math.sqrt(spread / d.length).toFixed(1)}`;
}

console.log("| climbs | pairs | won, points | how far, points |");
console.log("|---|---|---|---|");
for (const file of others) {
  const pairs = read(file).flatMap((c): [Climb, Climb][] => {
    const was = without.get(climbKey(c));
    return was ? [[was, c]] : [];
  });
  if (pairs.length < 2) throw new Error(`${file}: no climbs to match ${base}`);
  console.log(
    `| ${basename(file, ".jsonl")} | ${pairs.length} | ${worth(pairs, won)} | ${worth(pairs, progress)} |`,
  );
}
