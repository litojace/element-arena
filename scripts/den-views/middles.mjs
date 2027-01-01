// Does the party stand in the middle of the rug? From what views.spec.ts
// measured (measured.jsonl in the folder it wrote):
//
//   node scripts/den-views/middles.mjs /tmp/views
//
// `across` and `down`: from the rug's middle to the row's, in CSS px.
// `inside`: from the outer two's shadows' middles to the rug's ends, in
// drawing units (a shadow is about 60 wide each way with four on a phone).
// A room laid over the den (LAID) has no rug the page knows: give its place in
// the drawing, "x,y,rx,ry", as the second argument.
import { readFileSync } from "node:fs";

const folder = process.argv[2];
if (!folder) throw new Error("middles: name the folder DEN_VIEWS wrote to");
const laid = process.argv[3]?.split(",").map(Number);

/** Where the laid room's rug shows on the page, in CSS px. */
function laidRug({ size, den, seen, stage }) {
  if (laid?.length !== 4 || laid.some(Number.isNaN))
    throw new Error(
      `middles: ${den} at ${size} has no rug of its own; add "x,y,rx,ry"`,
    );
  const [x, y, rx, ry] = laid,
    px = (stage.r - stage.l) / (seen.r - seen.l),
    across = (u) => stage.l + (u - seen.l) * px,
    down = (v) => stage.t + (v - seen.t) * px;
  return {
    l: across(x - rx),
    r: across(x + rx),
    t: down(y - ry),
    b: down(y + ry),
  };
}

/** One view's numbers. */
function middles(view) {
  const { size, den, count, fighters, seen, stage } = view,
    rug = view.rug ?? laidRug(view),
    xs = fighters.map((f) => f.x),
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
