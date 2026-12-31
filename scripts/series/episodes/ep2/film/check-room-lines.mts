/**
 * Do the long lines of episode 2's kitchen, the bench's, the floor's and the
 * cupboards', lie where the lens has them in every picture? One that is off by
 * turns trembles (kitchen/cut-to-picture.ts).
 *   npx tsx scripts/series/episodes/ep2/film/check-room-lines.mts [from-to | from to]
 * It draws no figures: a second for some pictures.
 */
import { FPS } from "../../../engine/scene";
import { withServer } from "../../../page";
import type { OffLine } from "../kitchen/off-their-lines";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { askedNumbers } from "./asked-numbers";
import { followFrames } from "./follow-frames";

/** A line that is off by the same all along is no tremble: from one picture to
 *  the next it may move so many pixels against its own path. */
const STEADY = 0.3;
const [from, to] = askedNumbers(process.argv.slice(2));
/** So many pictures in one question. */
const AT_ONCE = 10;
let looked = 0,
  trembling = 0;
await withServer(async () => {
  for (const shot of timedShots()) {
    if (shot.number < from || shot.number > to) continue;
    const seen: OffLine[][] = [];
    await followFrames<OffLine[]>(shot, {
      ...{ module: "room-lines-of-shot.ts", asks: "offLinesAt" },
      atOnce: AT_ONCE,
      each: (frame, told) => (seen[frame] = told),
    });
    looked += seen.length;
    const nameOf = ({ nth, line }: OffLine) => `surface ${nth}'s ${line}`,
      lines = new Set(seen.flat().map(nameOf));
    for (const name of lines) {
      const steps = seen.flatMap((now, i) => {
          const was = seen[i - 1]?.find((it) => nameOf(it) === name),
            is = now.find((it) => nameOf(it) === name);
          return was && is
            ? [{ frame: i, by: Math.abs(is.by - was.by), is }]
            : [];
        }),
        bad = steps.filter(({ by }) => by > STEADY);
      if (!bad.length) continue;
      trembling += 1;
      const most = bad.reduce((a, b) => (b.by > a.by ? b : a));
      console.log(
        `TREMBLES ${labelOf(shot.number)}, ${name}: ${bad.length} pictures from ${(bad[0].frame / FPS).toFixed(2)} to ${(bad.at(-1)!.frame / FPS).toFixed(2)} s, at most ${most.by.toFixed(1)} px at ${(most.frame / FPS).toFixed(2)} s, round ${most.is.x}, ${most.is.y}`,
      );
    }
  }
});
console.log(`${looked} pictures, ${trembling} lines tremble`);
if (trembling) process.exitCode = 1;
