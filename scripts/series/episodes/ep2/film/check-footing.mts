/**
 * Does anybody in episode 2's kitchen stand with a part of its soles past the
 * bench's edge (kitchen/ground-under.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-footing.mts [from-to | from to]
 * `from-to` is a stretch in the film's seconds, `from to` are two shots. It
 * asks the film's code and paints nothing.
 */
import { FPS } from "../../../engine/scene";
import { solesPastTheBench } from "../kitchen/ground-under";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { askedNumbers } from "./asked-numbers";
import { readFrames } from "./read-staged";

const CHAMPIONS = ["voltkit", "pyranda", "mossloth", "cindrake"],
  /** In units: this much of a sole's rim may be over the edge. */
  RIM = 0.02;
const looksOf = new Map(
  timedShots().map((it) => [
    labelOf(it.number),
    it.from === "A" ? ("wall" as const) : ("oven" as const),
  ]),
);
let looked = 0,
  wrong = 0;
for (const { shot, frames } of await readFrames(
  ...askedNumbers(process.argv.slice(2)),
)) {
  for (const who of CHAMPIONS) {
    const past = frames.map(({ staged }) => {
        const at = staged.find((it) => it.who === who)?.at;
        return at ? solesPastTheBench(at, looksOf.get(shot)!) : 0;
      }),
      bad = past.flatMap((it, frame) => (it > RIM ? [frame] : []));
    looked += past.length;
    if (!bad.length) continue;
    wrong += 1;
    console.log(
      `ON AIR ${shot}, ${who}: ${(Math.max(...past) * 100).toFixed(0)} cm of its soles past the bench, ${(bad[0] / FPS).toFixed(2)} to ${(bad.at(-1)! / FPS).toFixed(2)} s, ${bad.length} frames`,
    );
  }
}
console.log(`${looked} pictures of somebody, ${wrong} stand past the edge`);
if (wrong) process.exitCode = 1;
