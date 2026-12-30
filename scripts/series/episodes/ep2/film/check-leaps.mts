/**
 * Is anybody or anything in episode 2's kitchen elsewhere, in other paws or
 * gone from one frame of a shot to the next (continuity/by-frame.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-leaps.mts [from-to | from to]
 * `from-to` is a stretch in the film's seconds, `from to` are two shots. It asks the film's code and paints nothing; check-middles.mts looks at the
 * pictures.
 */
import { reportLeaps } from "../../../continuity/by-frame";
import { askedNumbers } from "./asked-numbers";
import { readFrames } from "./read-staged";

const asked = askedNumbers(process.argv.slice(2));
if (!reportLeaps(await readFrames(...asked))) process.exitCode = 1;
