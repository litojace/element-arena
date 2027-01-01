/**
 * Do anybody's eyes in episode 2's kitchen turn into another drawing for a
 * picture or two and back (continuity/eye-flashes.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-eyes.mts [from-to | from to]
 * `from-to` is a stretch in the film's seconds, `from to` are two shots. It asks
 * the film's code and paints nothing.
 */
import { reportLeaps } from "../../../continuity/by-frame";
import { eyeFlashesIn } from "../../../continuity/eye-flashes";
import { askedNumbers } from "./asked-numbers";
import { readFrames } from "./read-staged";

const asked = askedNumbers(process.argv.slice(2));
if (!reportLeaps(await readFrames(...asked), eyeFlashesIn))
  process.exitCode = 1;
