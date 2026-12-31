/**
 * A breath never moves what is on the floor (the owner, 30 Dec): as long as
 * somebody stands, sits or lies there, its feet, its seat and the mitts that
 * carry it stay on their spot, and breath lives above them.
 *   npx tsx scripts/series/episodes/ep3/clips/check-breath.mts [shot…]
 * All shots if none is named. Fails where one moves by more than half a pixel
 * of the film.
 */
import type { movedIn } from "./breath-page";
import { eachShot } from "./each-shot";

type Moved = Awaited<ReturnType<typeof movedIn>>;
const MOST = 0.5;
let [looks, wrong] = [0, 0];
await eachShot<Moved>("breath-page.ts", "movedIn", (shot, moved) => {
  looks += moved.length;
  const off = moved.filter(({ up, aside }) => !(Math.max(up, aside) <= MOST));
  wrong += off.length;
  for (const { who, spot, from, to, up, aside } of off)
    console.log(
      `WRONG shot ${shot}: ${who}'s ${spot} moves ${up.toFixed(1)} up and down, ${aside.toFixed(1)} aside, frames ${from} to ${to}`,
    );
  console.log(`shot ${shot}: ${moved.length} at rest, ${off.length} wrong`);
});
console.log(`${looks} rests looked at, ${wrong} not still`);
if (!looks) throw new Error("Nobody rested: nothing was seen");
if (wrong) process.exitCode = 1;
