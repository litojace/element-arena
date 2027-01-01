/**
 * Does anybody in episode 2's kitchen look another way from one frame of a shot
 * to the next with its eyes open (continuity/turns.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-turns.mts [from-to | from to]
 * `from-to` is a stretch in the film's seconds, `from to` are two shots. It asks
 * the film's code and paints nothing.
 */
import { reportLeaps } from "../../../continuity/by-frame";
import { flipsIn } from "../../../continuity/turns";
import { askedNumbers } from "./asked-numbers";
import { readFrames } from "./read-staged";

const asked = askedNumbers(process.argv.slice(2));
if (!reportLeaps(await readFrames(...asked), flipsIn)) process.exitCode = 1;
