/**
 * Does anybody or anything in episode 2's kitchen jump, turn round or change
 * while nobody sees it, from one shot to the next (continuity/jumps.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-jumps.mts [from] [to]
 *     [--table <the council's ep2.tsv>] [--drawn <out.tsv>]
 * `--table` holds each frame to the council's plan too, and says beside a jump
 * how that plan has it seen; `--drawn` writes what is drawn as such a table, in
 * the kitchen map's units. It asks the film's own code for the first and the last frame of each shot; it
 * paints nothing, so what a frame hides or leaves out is not in it.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { againstTable, differsTold } from "../../../continuity/against-table";
import { drawnTable } from "../../../continuity/drawn-table";
import { readRows, rowOf, type Row } from "../../../continuity/council-table";
import {
  jumpsIn,
  jumpTold,
  type Jump,
  type StagedShot,
} from "../../../continuity/jumps";
import { COUNCIL_MAP } from "../council-map";
import { numberFrom } from "../plan/shots";
import { readStaged } from "./read-staged";

const args = process.argv.slice(2);
/** The value after that name, taken out of the arguments. */
function option(name: string) {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args.splice(i, 2)[1];
}
const table = option("--table"),
  drawn = option("--drawn"),
  [from = 0, to = Infinity] = args.map(numberFrom),
  rows = table ? readRows(readFileSync(table, "utf8")) : [];

const stretches = await readStaged(from, to),
  shots = stretches.flat(),
  jumps = stretches.flatMap(jumpsIn);
/** (The table's word for a change it has no more to say on.) */
const PLAIN = "in the picture";
/** How the council's plan has that change seen, if it has a word on it. */
function plannedFor({ who, from, to }: Jump) {
  const said = (row?: Row) =>
      row?.changed && row.how_seen !== PLAIN ? row.how_seen : "",
    how =
      said(rowOf(rows, to, "end", who)) || said(rowOf(rows, from, "end", who));
  return how ? `\n         the plan: ${how}` : "";
}
if (drawn) writeFileSync(drawn, drawnTable(shots, COUNCIL_MAP));
for (const it of jumps) console.log(jumpTold(it) + plannedFor(it));
const differs = againstTable(rows, shots, COUNCIL_MAP);
for (const it of differs) console.log(differsTold(it));
const count = (kind: Jump["kind"]) =>
  jumps.filter((it) => it.kind === kind).length;
console.log(
  `${shots.length} shots of the kitchen: ${count("impossible")} jumps, ${count("untold")} changes nobody saw${table ? `, ${differs.length} other than in the table` : ""}`,
);
if (count("impossible")) process.exitCode = 1;
