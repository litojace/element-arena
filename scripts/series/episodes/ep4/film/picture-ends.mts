/**
 * The first and the last frame of each shot of episode 4:
 *   npx tsx scripts/series/episodes/ep4/film/picture-ends.mts <folder> [shot…]
 */
import { pictureEnds } from "../../../picture-ends";
import { CUT_SHOTS, cutShot } from "../plan/cut";

await pictureEnds({
  clipPage: "scripts/series/episodes/ep4/clips/clip-page.ts",
  ...{ shots: CUT_SHOTS, cutShot },
});
