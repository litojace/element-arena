/**
 * Is anybody or anything in episode 2's kitchen elsewhere, in other paws or
 * gone from one frame of a shot to the next (continuity/by-frame.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-leaps.mts [from] [to]
 * It asks the film's code and paints nothing; check-middles.mts looks at the
 * pictures.
 */
import { reportLeaps } from "../../../continuity/by-frame";
import { numberFrom } from "../plan/shots";
import { readFrames } from "./read-staged";

const [from = 0, to = Infinity] = process.argv.slice(2).map(numberFrom);
if (!reportLeaps(await readFrames(from, to))) process.exitCode = 1;
