// Two rounds of the demo next to today's champions: front, side and back of
// each, cut from the comparison sheets of each round (final-sheets.ts).
//   npx tsx scripts/champion-redesign/rounds-sheet.ts <out.png> <round1Dir> <round2Dir> [namePrefix]
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CHAMPIONS } from "./filmed";
import { saveSheet } from "./sheet";

const [, , out, first, second, prefix = "02-compare-"] = process.argv;
/** Where the rows sit on a comparison sheet, in its pixels. */
const ROW = { left: 27, width: 1582, height: 508, today: 117, now: 634 };
const row = (dir: string, id: string, y: number, label: string) =>
  `<div class="row"><b>${label}</b><i style="background-image:url(data:image/png;base64,${readFileSync(
    join(dir, `${prefix}${id}.png`),
  ).toString(
    "base64",
  )});background-position:-${ROW.left}px -${y}px"></i></div>`;
await saveSheet(
  out,
  `<h1>Today, round 1 and round 2</h1>${Object.entries(CHAMPIONS)
    .map(
      ([id, name]) =>
        `<h2>${name}</h2>${row(first, id, ROW.today, "Today (main)")}${row(first, id, ROW.now, "Round 1")}${row(second, id, ROW.now, "Round 2")}`,
    )
    .join("")}`,
  `.row{align-items:center}.row b{width:130px}h2{margin:10px 0 4px}i{display:block;width:${ROW.width}px;height:${ROW.height}px}`,
);
