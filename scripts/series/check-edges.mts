/**
 * Looks for a picture that stops before its frame does, in a finished video:
 *   npx tsx scripts/series/check-edges.mts <video.mp4>
 * On all four sides of every frame, no flat strip may lie along the edge
 * where the ground or the sky should go on (video-edges.ts). Lists each
 * stretch that has one, and fails if there is any. check.mts asks the same.
 */
import { emptyEdges, told } from "./video-edges";

const [video] = process.argv.slice(2);
if (!video) throw new Error("Say the video");
const { frames, stretches } = await emptyEdges(video);
for (const stretch of stretches) console.log(`EMPTY ${told(stretch)}`);
console.log(
  `${frames} frames, ${stretches.length} stretches where the picture stops before the frame`,
);
process.exit(stretches.length ? 1 : 0);
