/**
 * Does anything jump, vanish or appear inside a shot of episode 2, or does a
 * picture stop before its frame (continuity/look-through.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-middles.mts <folder> [shot…]
 * It draws every frame: minutes for a few shots, an hour or more for all.
 */
import { lookThrough } from "../../../continuity/look-through";
import { filmShots } from "./film-shots";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
await lookThrough(folder, filmShots(asked));
