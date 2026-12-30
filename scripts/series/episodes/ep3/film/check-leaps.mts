/**
 * Is anybody or anything in episode 3 elsewhere, in other paws or gone from one
 * frame of a shot to the next (continuity/by-frame.ts)?
 *   npx tsx scripts/series/episodes/ep3/film/check-leaps.mts
 * It asks the film's code and paints nothing; check-middles.mts looks at the
 * pictures.
 */
import { reportLeaps } from "../../../continuity/by-frame";
import { readFrames } from "./read-staged";

if (!reportLeaps(await readFrames())) process.exitCode = 1;
