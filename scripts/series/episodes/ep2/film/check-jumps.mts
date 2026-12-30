/**
 * Does anybody or anything in episode 2's kitchen jump, turn round or change
 * while nobody sees it, or go missing, from one shot to the next
 * (continuity/jumps.ts, continuity/holes.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-jumps.mts [from] [to]
 *     [--table <the council's ep2.tsv>] [--drawn <out.tsv>]
 * `--table` holds each frame to the council's plan too, and says beside a jump
 * how that plan has it seen; `--drawn` writes what is drawn as such a table, in
 * the kitchen map's units. It asks the film's own code for the first and the
 * last frame of each shot; it paints nothing, so what a frame hides or leaves
 * out is not in it.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { readRows } from "../../../continuity/council-table";
import { drawnTable } from "../../../continuity/drawn-table";
import { optionIn } from "../../../continuity/options";
import { reportCuts } from "../../../continuity/report";
import { COUNCIL_MAP as map } from "../council-map";
import { numberFrom } from "../plan/shots";
import { readStaged } from "./read-staged";

const args = process.argv.slice(2),
  table = optionIn(args, "--table"),
  drawn = optionIn(args, "--drawn"),
  [from = 0, to = Infinity] = args.map(numberFrom),
  stretches = await readStaged(from, to);
if (drawn) writeFileSync(drawn, drawnTable(stretches.flat(), map));
const plan = table
  ? { rows: readRows(readFileSync(table, "utf8")), map }
  : undefined;
if (!reportCuts(stretches, { plan })) process.exitCode = 1;
