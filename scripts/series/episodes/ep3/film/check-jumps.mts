/**
 * Does anybody or anything on episode 3's roof jump, turn round or go missing
 * from one shot to the next (continuity/jumps.ts, continuity/holes.ts)?
 *   npx tsx scripts/series/episodes/ep3/film/check-jumps.mts
 *     [--table <the council's ep3.tsv>] [--drawn <out.tsv>]
 * `--table` holds each frame to the council's plan too; `--drawn` writes what is
 * drawn as such a table. It asks the film's own code for the first and the last
 * frame of each shot and paints nothing: who hides behind something is named
 * too. The wire, the tail's load, the towel and the sheet are not in it.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { readRows } from "../../../continuity/council-table";
import { drawnTable } from "../../../continuity/drawn-table";
import { optionIn } from "../../../continuity/options";
import { reportCuts } from "../../../continuity/report";
import { COUNCIL_MAP as map } from "../council-map";
import { readStaged } from "./read-staged";

const args = process.argv.slice(2),
  table = optionIn(args, "--table"),
  drawn = optionIn(args, "--drawn"),
  stretches = await readStaged();
if (drawn) writeFileSync(drawn, drawnTable(stretches.flat(), map));
const plan = table
  ? { rows: readRows(readFileSync(table, "utf8")), map }
  : undefined;
if (!reportCuts(stretches, { plan })) process.exitCode = 1;
