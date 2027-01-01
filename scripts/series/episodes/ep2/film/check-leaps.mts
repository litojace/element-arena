/**
 * Is anybody or anything in episode 2's kitchen elsewhere, in other paws or
 * gone from one frame of a shot to the next (continuity/by-frame.ts)? And does
 * the chestnut go on as it did where a paw lets go of it (continuity/handed.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-leaps.mts [from-to | from to]
 * `from-to` is a stretch in the film's seconds, `from to` are two shots. It asks the film's code and paints nothing; check-middles.mts looks at the
 * pictures.
 */
import { reportLeaps } from "../../../continuity/by-frame";
import { reportHandOvers } from "../../../continuity/handed";
import { askedNumbers } from "./asked-numbers";
import { readFrames, readNut } from "./read-staged";

const asked = askedNumbers(process.argv.slice(2));
const handed = reportHandOvers(await readNut(...asked));
if (!reportLeaps(await readFrames(...asked)) || !handed) process.exitCode = 1;
