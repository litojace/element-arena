/**
 * Does anything jump in episode 2's filmed pictures where one shot takes over
 * from another with no cut to be seen (../../../seam-pictures.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-seam-pictures.mts <work folder> [from to]
 * `from to` are shots; those that are not filmed are told, and left out.
 */
import { resolve } from "node:path";
import { FPS } from "../../../engine/scene";
import { BESIDE, pictureJumps, squaresOf } from "../../../seam-pictures";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { frameFile, framesOf, isThere } from "./frame-files";

const [folder, from = "0", to = "999"] = process.argv.slice(2);
if (!folder) throw new Error("Say the work folder with the filmed shots");
const work = resolve(folder),
  shots = timedShots().filter(
    ({ number }) => number >= Number(from) && number <= Number(to),
  );
let jumped = 0;
for (const [i, after] of shots.slice(1).entries()) {
  const before = shots[i],
    name = `${labelOf(before.number)} to ${labelOf(after.number)} (${after.at.toFixed(2)} s)`;
  if (![before, after].every((it) => isThere(work, it, FPS))) {
    console.log(`${name}: not filmed`);
    continue;
  }
  const files = [
      ...framesOf(before, FPS)
        .slice(-BESIDE)
        .map((it) => frameFile(work, before, it)),
      ...framesOf(after, FPS)
        .slice(0, BESIDE)
        .map((it) => frameFile(work, after, it)),
    ],
    jumps = pictureJumps(squaresOf(files));
  if (!jumps) continue;
  jumped += jumps.length;
  console.log(`${name}: one view, ${jumps.length} jumps`);
  for (const it of jumps)
    console.log(
      `  x ${it.from.x} to ${it.to.x}, y ${it.from.y} to ${it.to.y}: ${it.squares} squares, up to ${it.much} of 255`,
    );
}
if (jumped) process.exitCode = 1;
