/**
 * Does a soft shade lie on a thing or on somebody instead of on the ground, and
 * does who is behind come before what it touches, with no cut between
 * (engine/over-each-other.ts)? Every frame of the film, or from one second of
 * it to another:
 *   npx tsx scripts/series/check-over.mts [from to]
 * It tells what was let stand (episodes/ep1/over-accepted.ts) apart.
 */
import { swapsBetween } from "./engine/over-each-other";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { whyOver } from "./episodes/ep1/over-accepted";
import { cutFrames, eachFrame } from "./each-frame";
import { spellsOf, spellTold, whenOf, type Seen } from "./spells";

const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const seen: Seen[] = [];
let looked = 0,
  pairs = 0;
await eachFrame(
  { from, to },
  (film, times) => film.over(times),
  (frame, now, before) => {
    looked++;
    pairs += now.pairs.length;
    for (const { shade, on, pixels, x, y } of now.onThings)
      seen.push({
        ...{ frame, much: pixels, name: `${shade} on ${on}` },
        what: `${pixels} pixels round ${x}, ${y}`,
      });
    if (!before || cutFrames.has(frame)) return;
    for (const it of swapsBetween(before.pairs, now.pairs))
      seen.push({
        ...{ frame, much: it.pixels },
        name: `${it.before} was behind ${it.behind}, and is before it`,
        what: `${it.pixels} pixels shared`,
      });
  },
);
let wrong = 0;
for (const it of spellsOf(seen)) {
  const why = whyOver(it.name, whenOf(it));
  if (!why) wrong++;
  console.log(why ? `${spellTold(it, "meant")}: ${why}` : spellTold(it));
}
console.log(
  `${looked} pictures, ${pairs} times one over another, ${wrong} stretches wrong`,
);
if (!pairs) throw new Error("Nothing was over anything: the check saw nothing");
if (wrong) process.exitCode = 1;
