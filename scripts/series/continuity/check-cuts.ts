/** The check of an episode's cuts, for its check-jumps.mts:
 *  [--table <the council's table>] [--drawn <out.tsv>]
 *  `--table` holds each frame to the council's plan too; `--drawn` writes what
 *  is drawn as such a table. */
import { readFileSync, writeFileSync } from "node:fs";
import type { CouncilMap } from "./against-table";
import { readRows } from "./council-table";
import { drawnTable } from "./drawn-table";
import { optionIn } from "./options";
import { reportCuts } from "./report";

type Stretches = Parameters<typeof reportCuts>[0] &
  Parameters<typeof drawnTable>[0][];

export async function checkCuts(
  read: () => Promise<Stretches>,
  map: CouncilMap,
) {
  const args = process.argv.slice(2),
    table = optionIn(args, "--table"),
    drawn = optionIn(args, "--drawn"),
    stretches = await read();
  if (drawn) writeFileSync(drawn, drawnTable(stretches.flat(), map));
  const plan = table
    ? { rows: readRows(readFileSync(table, "utf8")), map }
    : undefined;
  if (!reportCuts(stretches, { plan })) process.exitCode = 1;
}
