/**
 * Does everybody in episode 2 face, look, reach and go toward what it means,
 * as the room is, and stand on the same side after a cut (continuity/ways.ts,
 * plan/ways.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-ways.mts [from-to | from to]
 * It asks the film's code four times a second, and draws no picture.
 */
import { wrongWays } from "../../../continuity/ways";
import { FPS } from "../../../engine/scene";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { WAYS } from "../plan/ways";
import { askedNumbers } from "./asked-numbers";

const EVERY = 0.25;
const [first, last] = askedNumbers(process.argv.slice(2)),
  asked = timedShots()
    .filter(({ number }) => number >= first && number <= last)
    .map(({ number, lasts }) => ({
      number,
      times: [
        ...Array.from(
          { length: Math.ceil(lasts / EVERY) },
          (_, i) => i * EVERY,
        ),
        lasts - 1 / FPS,
      ],
    }));
const told = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(
      async ({ module, asked }) => {
        const { waysOf } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./ways-of-shot");
        return asked.map(({ number, times }) => waysOf(number, times));
      },
      {
        module: moduleUrl("scripts/series/episodes/ep2/film/ways-of-shot.ts"),
        asked,
      },
    ),
  ),
);
const found = wrongWays(
  WAYS,
  asked.map(({ number }, i) => ({ shot: labelOf(number), frames: told[i] })),
);
for (const { shot, who, what } of found)
  console.log(`WRONG ${shot}: ${who} ${what}`);
console.log(`${asked.length} shots, ${found.length} ways wrong`);
if (found.length) process.exitCode = 1;
