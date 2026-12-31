/**
 * Does anybody in episode 2's kitchen stand with a part of its soles past the
 * bench's edge (kitchen/ground-under.ts), and does any shadow, of a tail, a
 * figure or a thing, come, go or change at once (continuity/shadow-pops.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-footing.mts [from-to | from to]
 * `from-to` is a stretch in the film's seconds, `from to` are two shots. The
 * soles it asks of the film's code; for the shadows it draws the figures, about
 * a second for each picture.
 */
import { popsIn, popTold } from "../../../continuity/shadow-pops";
import { FPS } from "../../../engine/scene";
import { withServer } from "../../../page";
import { solesPastTheBench } from "../kitchen/ground-under";
import type { SeenShadow } from "../kitchen/shadows-seen";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { askedNumbers } from "./asked-numbers";
import { followFrames } from "./follow-frames";
import { readFrames } from "./read-staged";
import { SHADOWS_THAT_COME } from "./shadows-that-come";

const CHAMPIONS = ["voltkit", "pyranda", "mossloth", "cindrake"],
  /** In units: this much of a sole's rim may be over the edge. */
  RIM = 0.02;
const looksOf = new Map(
  timedShots().map((it) => [
    labelOf(it.number),
    it.from === "A" ? ("wall" as const) : ("oven" as const),
  ]),
);
const [from, to] = askedNumbers(process.argv.slice(2));
let looked = 0,
  wrong = 0;
for (const { shot, frames } of await readFrames(from, to)) {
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

let shadows = 0,
  pops = 0;
/** So many pictures in one question. */
const AT_ONCE = 15;
await withServer(async () => {
  for (const shot of timedShots()) {
    if (shot.number < from || shot.number > to) continue;
    const frames: SeenShadow[][] = [];
    await followFrames<SeenShadow[]>(shot, {
      ...{ module: "shadows-of-shot.ts", asks: "shadowsAt", atOnce: AT_ONCE },
      each: (frame, seen) => (frames[frame] = seen),
    });
    shadows += frames.reduce((n, it) => n + it.length, 0);
    const known = SHADOWS_THAT_COME.filter((it) => it.shot === shot.number);
    for (const pop of popsIn(frames)) {
      const t = pop.frame / FPS;
      if (
        known.some((it) => it.who === pop.whose && it.from <= t && t <= it.to)
      )
        continue;
      pops += 1;
      console.log(`POP    ${labelOf(shot.number)}, ${popTold(pop)}`);
    }
  }
});
console.log(`${shadows} shadows, ${pops} come, go or change at once`);
if (wrong || pops) process.exitCode = 1;
