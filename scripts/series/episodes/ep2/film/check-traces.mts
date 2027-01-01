/**
 * Does every mark left in episode 2's flour stay until the story takes it away
 * (traces.ts)? From shot to shot, wherever its place is in the picture.
 *   npx tsx scripts/series/episodes/ep2/film/check-traces.mts [from-to | from to]
 * It asks the film's code of every frame, and draws no picture.
 */
import { framesOf } from "../../../continuity/by-frame";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { askedNumbers } from "./asked-numbers";

const [first, last] = askedNumbers(process.argv.slice(2)),
  asked = timedShots()
    .filter(({ number }) => number >= first && number <= last)
    .map(({ number, lasts }) => ({ number, times: framesOf(lasts) }));
const told = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(
      async ({ module, asked }) => {
        const { wrongTracesOf } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./traces-of-shot");
        return asked.map(({ number, times }) => wrongTracesOf(number, times));
      },
      {
        module: moduleUrl("scripts/series/episodes/ep2/film/traces-of-shot.ts"),
        asked,
      },
    ),
  ),
);
let wrong = 0;
for (const [i, frames] of told.entries()) {
  const seen = new Map<string, number[]>();
  frames.forEach((found, frame) => {
    for (const { name, what } of found) {
      const key = `${name} is ${what}`;
      seen.set(key, [...(seen.get(key) ?? []), asked[i].times[frame]]);
    }
  });
  wrong += seen.size;
  for (const [what, times] of seen)
    console.log(
      `WRONG ${labelOf(asked[i].number)}: ${what}, ${times[0].toFixed(2)} to ${times.at(-1)!.toFixed(2)} s (${times.length} of ${frames.length} pictures)`,
    );
}
console.log(`${asked.length} shots, ${wrong} marks wrong`);
if (wrong) process.exitCode = 1;
