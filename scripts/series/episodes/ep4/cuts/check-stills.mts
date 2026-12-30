/**
 * Does anybody or anything on episode 4's lake stand elsewhere, or go missing,
 * from one still to the next (continuity/jumps.ts, continuity/holes.ts)?
 *   npx tsx scripts/series/episodes/ep4/cuts/check-stills.mts
 *     [--table <the council's ep4.tsv>] [--drawn <out.tsv>]
 * One picture a shot: what a shot itself will move is named as well. `--table`
 * holds each to the council's plan too; `--drawn` writes what is drawn as such a
 * table. It paints nothing: who hides behind something, or is far off in the
 * fog, is named too. The hats, the block, the rope and the reeds are not in it.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { readRows } from "../../../continuity/council-table";
import { drawnTable } from "../../../continuity/drawn-table";
import { optionIn } from "../../../continuity/options";
import { reportCuts } from "../../../continuity/report";
import { COUNCIL_MAP as map } from "../council-map";
import { readStills } from "./read-stills";

const args = process.argv.slice(2),
  table = optionIn(args, "--table"),
  drawn = optionIn(args, "--drawn"),
  stretches = await readStills();
if (drawn) writeFileSync(drawn, drawnTable(stretches.flat(), map));
const plan = table
  ? { rows: readRows(readFileSync(table, "utf8")), map }
  : undefined;
if (!reportCuts(stretches, { plan })) process.exitCode = 1;
