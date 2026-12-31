// Does the party stand in the middle of the rug? From what views.spec.ts
// measured (measured.jsonl in the folder it wrote):
//
//   node scripts/den-views/middles.mjs /tmp/views
//
// `across` and `down`: from the rug's middle to the row's, in CSS px.
// `inside`: from the outer two's shadows' middles to the rug's ends, in
// drawing units (a shadow is about 60 wide each way with four on a phone).
import { readFileSync } from "node:fs";

const folder = process.argv[2];
if (!folder) throw new Error("middles: name the folder DEN_VIEWS wrote to");

/** One view's numbers. */
function middles({ size, den, count, fighters, rug, seen, stage }) {
  const xs = fighters.map((f) => f.x),
    left = Math.min(...xs),
    right = Math.max(...xs),
    feet = fighters.reduce((sum, f) => sum + f.y, 0) / fighters.length,
    unit = (seen.r - seen.l) / (stage.r - stage.l);
  return {
    den,
    size,
    party: count,
    across: +((left + right) / 2 - (rug.l + rug.r) / 2).toFixed(1),
    down: +(feet - (rug.t + rug.b) / 2).toFixed(1),
    "inside, left": Math.round((left - rug.l) * unit),
    "inside, right": Math.round((rug.r - right) * unit),
  };
}

const width = (row) => parseInt(row.size, 10);
console.table(
  readFileSync(`${folder}/measured.jsonl`, "utf8")
    .trim()
    .split("\n")
    .map((line) => middles(JSON.parse(line)))
    .sort(
      (a, b) =>
        a.den.localeCompare(b.den) || width(a) - width(b) || a.party - b.party,
    ),
);
