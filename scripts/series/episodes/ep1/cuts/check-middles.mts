/**
 * Does anything jump, vanish or appear inside a shot of episode 1, or does a
 * picture stop before its frame (continuity/look-through.ts)?
 *   npx tsx scripts/series/episodes/ep1/cuts/check-middles.mts <folder> [from to]
 * `from` and `to` are the film's seconds in which the shots start. It draws
 * every frame: an hour or more for the whole film.
 */
import { lookThrough } from "../../../continuity/look-through";
import { filmShots } from "./film-shots";

const [folder, ...span] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
await lookThrough(folder, filmShots(...span.map(Number)));
