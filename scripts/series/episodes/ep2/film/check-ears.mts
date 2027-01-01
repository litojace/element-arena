/**
 * Does any ear or horn seen from the side come off its head
 * (engine/ear-roots.ts)? Every take asks it of the pictures it draws; this
 * asks it of whole shots, about a second for each picture.
 *   npx tsx scripts/series/episodes/ep2/film/check-ears.mts [from to]
 */
import { FPS } from "../../../engine/scene";
import { withServer } from "../../../page";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { askedNumbers } from "./asked-numbers";
import { followFrames } from "./follow-frames";

/** So many pictures in one question. */
const AT_ONCE = 15;
const [from, to] = askedNumbers(process.argv.slice(2));
let looked = 0,
  wrong = 0;
await withServer(async () => {
  for (const shot of timedShots()) {
    if (shot.number < from || shot.number > to) continue;
    const frames: string[][] = [];
    await followFrames<string[]>(shot, {
      ...{ module: "ears-of-shot.ts", asks: "earsAt", atOnce: AT_ONCE },
      each: (frame, off) => (frames[frame] = off),
    });
    looked += frames.length;
    frames.forEach((off, frame) => {
      wrong += off.length;
      for (const it of off)
        console.log(
          `OFF    ${labelOf(shot.number)} at ${(frame / FPS).toFixed(2)} s: ${it}`,
        );
    });
  }
});
console.log(`${looked} pictures, ${wrong} ears or horns off their heads`);
if (wrong) process.exitCode = 1;
