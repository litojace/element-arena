/**
 * Does anything jump, vanish or appear inside a shot of episode 3, or does a
 * picture stop before its frame (continuity/look-through.ts)?
 *   npx tsx scripts/series/episodes/ep3/film/check-middles.mts <folder>
 *     [from-to | shot…] [--film <finished file> [--starts <second>]]
 * `from-to` is a stretch in the film's seconds. A finished file takes seconds;
 * without one it draws every frame, 1 to 3 s each.
 */
import { lookAsAsked } from "../../../continuity/look-asked";
import { filmShots } from "./film-shots";

await lookAsAsked(process.argv.slice(2), filmShots());
