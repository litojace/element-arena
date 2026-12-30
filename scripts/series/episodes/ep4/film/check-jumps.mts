/**
 * Does anybody or anything on episode 4's lake jump, turn round or go missing
 * from one shot to the next (continuity/jumps.ts, continuity/holes.ts)?
 *   npx tsx scripts/series/episodes/ep4/film/check-jumps.mts
 *     [--table <the council's ep4.tsv>] [--drawn <out.tsv>]
 * It asks the film's own code for the first and the last frame of each shot and
 * paints nothing: who hides behind something is named too. A shot that doesn't
 * move yet counts as its stills.
 */
import { checkCuts } from "../../../continuity/check-cuts";
import { COUNCIL_MAP } from "../council-map";
import { readEnds } from "./read-ends";

await checkCuts(readEnds, COUNCIL_MAP);
