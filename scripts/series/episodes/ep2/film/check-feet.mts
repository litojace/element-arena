/**
 * Is the far foot of whoever stands in profile as much higher in the picture as
 * the ground is there? On a floor seen from above the far sole is never as low
 * as the near one.
 *   npx tsx scripts/series/episodes/ep2/film/check-feet.mts [from-to | from to]
 * It tells every shot with somebody in profile, in the film's pixels, and fails
 * on those further off than OFF. It asks the film's code and paints nothing.
 */
import { framesOf } from "../../../continuity/by-frame";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { askedNumbers } from "./asked-numbers";

/** So many pixels lower than the lens has it nobody sees. */
const OFF = 6;

const [first, last] = askedNumbers(process.argv.slice(2)),
  asked = timedShots()
    .filter(({ number }) => number >= first && number <= last)
    .map(({ number, lasts }) => ({ number, times: framesOf(lasts) }));
const seen = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(
      async ({ module, asked }) => {
        const { feetOfShot } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./feet-of-shot");
        return asked.map(({ number, times }) => feetOfShot(number, times));
      },
      {
        module: moduleUrl("scripts/series/episodes/ep2/film/feet-of-shot.ts"),
        asked,
      },
    ),
  ),
);
let wrong = 0;
for (const [i, feet] of seen.entries())
  for (const who of new Set(feet.map((it) => it.who))) {
    const own = feet.filter((it) => it.who === who),
      worst = own.reduce((a, b) =>
        b.lens - b.drawn > a.lens - a.drawn ? b : a,
      ),
      off = worst.lens - worst.drawn > OFF;
    if (off) wrong++;
    console.log(
      `${off ? "LOW " : "ok  "} ${labelOf(asked[i].number)}, ${who} at ${worst.t.toFixed(2)} s: far sole ${worst.drawn.toFixed(1)} px higher, by the lens ${worst.lens.toFixed(1)} (${own.length} pictures)`,
    );
  }
console.log(`${wrong} with a far foot too low`);
if (wrong) process.exitCode = 1;
