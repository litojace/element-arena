/**
 * Does anybody jump where one shot takes over from another under the same lens
 * (seams.ts)? Every part, limb and tail of every figure, over the whole film:
 *   npx tsx scripts/series/check-seams.mts
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { seamMeantAt } from "./episodes/ep1/seams-meant";
import { lookOver } from "./look-over";
import { BESIDE, changesOf, jumpsOver, lensJumpAt, zoomAt } from "./seams";
import { secondsOf } from "./trembles";

const { cuts, seams } = changesOf(EPISODE_1);
let wrong = 0;
await lookOver(
  seams.map((seam) => ({ from: seam - BESIDE, to: seam + BESIDE })),
  async (film, { from, to }) => {
    const frames = Array.from({ length: to - from }, (_, i) => from + i),
      seen = await film.stands(frames.map(secondsOf)),
      seam = from + BESIDE,
      jumps = [
        ...lensJumpAt(EPISODE_1, seam),
        ...jumpsOver(
          seen.slice(0, BESIDE),
          seen.slice(BESIDE),
          zoomAt(EPISODE_1, seam),
        ),
      ],
      figures = new Set(seen.flat().map(({ who }) => who));
    const meant = seamMeantAt(seam / FPS);
    if (meant) {
      console.log(
        `meant ${(seam / FPS).toFixed(2)} s: ${meant.why} (${jumps.length} jumps)`,
      );
      return;
    }
    wrong += jumps.length;
    for (const { name, what } of jumps)
      console.log(`BROKEN ${(seam / FPS).toFixed(2)} s: ${name} ${what}`);
    console.log(
      `${(seam / FPS).toFixed(2)} s: ${figures.size} figures, ${jumps.length} jumps`,
    );
  },
);
console.log(
  `${cuts.length} cuts, ${seams.length} changes of shot under one lens, ${wrong} jumps over them`,
);
if (wrong) process.exitCode = 1;
