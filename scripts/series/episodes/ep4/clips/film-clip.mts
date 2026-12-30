/**
 * Films a shot of episode 4 that moves (clips/), without sound:
 *   npx tsx scripts/series/episodes/ep4/clips/film-clip.mts <folder> <shot> [frames a second]
 */
import { filmClip } from "../../../film-clip";

await filmClip("scripts/series/episodes/ep4/clips/clip-page.ts");
