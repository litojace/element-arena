/**
 * The first and the last frame of each shot of episode 2 (paint-ends.ts):
 *   npx tsx scripts/series/episodes/ep2/film/picture-ends.mts <folder>
 *     [from-to | shot…]
 * All shots if none is named; `from-to` is a stretch in the film's seconds, with the
 * shot on either side of it.
 */
import { askedShots } from "../../../continuity/asked-shots";
import { paintEnds } from "../../../continuity/paint-ends";
import { filmShots } from "./film-shots";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
await paintEnds(folder, askedShots(filmShots(), asked, { borders: true }));
