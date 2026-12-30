/**
 * The first and the last frame of each shot of episode 3 (paint-ends.ts):
 *   npx tsx scripts/series/episodes/ep3/film/picture-ends.mts <folder> [shot…]
 * All shots if none is named.
 */
import { paintEnds } from "../../../continuity/paint-ends";
import { filmShots } from "./film-shots";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
await paintEnds(folder, filmShots(asked));
