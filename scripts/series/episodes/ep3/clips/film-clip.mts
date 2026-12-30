/**
 * Films a shot of episode 3 that moves (clips/), without sound:
 *   npx tsx scripts/series/episodes/ep3/clips/film-clip.mts <folder> <shot, or scenery's name> [frames a second]
 */
import { filmClip } from "../../../film-clip";

await filmClip("scripts/series/episodes/ep3/clips/clip-page.ts");
