/**
 * Does anybody or anything jump where one shot takes over from another under
 * the same lens (seams.ts)? Every part, limb and tail of every figure, every
 * box and every painted thing, over the whole film:
 *   npx tsx scripts/series/check-seams.mts
 */
import { EPISODE_1 } from "./episodes/ep1/episode";
import { seamMeantAt } from "./episodes/ep1/seams-meant";
import { tellSeams } from "./tell-seams";

await tellSeams(EPISODE_1, seamMeantAt);
