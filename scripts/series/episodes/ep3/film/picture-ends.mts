/**
 * The first and the last frame of each shot of episode 3:
 *   npx tsx scripts/series/episodes/ep3/film/picture-ends.mts <folder> [shot…]
 */
import { pictureEnds } from "../../../picture-ends";
import { CUT_SHOTS, cutShot, filmedAs } from "../plan/cut";

await pictureEnds({
  clipPage: "scripts/series/episodes/ep3/clips/clip-page.ts",
  ...{ shots: CUT_SHOTS, cutShot, filmedAs },
});
