/**
 * Does everybody in episode 3 face, look, reach and go toward what it means,
 * as the roof is, and stand on the same side after a cut (continuity/ways.ts,
 * plan/ways.ts)?
 *   npx tsx scripts/series/episodes/ep3/film/check-ways.mts <scene>...
 * It asks the film's code ten times a second, and draws no picture. Who hangs
 * on the tail or goes sideways facing us: clips/check-ways.mts.
 */
import { wrongWays } from "../../../continuity/ways";
import { FPS } from "../../../engine/scene";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { theScene } from "../plan/scenes";
import { LATER, WAYS } from "../plan/ways";

const EVERY = 0.1;
const numbers = process.argv.slice(2).map(Number);
if (!numbers.length) throw new Error("Which scenes? check-ways.mts 1 2");
const asked = numbers
  .flatMap((number) => theScene(number).shots)
  .map(({ name, lasts }) => ({
    name,
    times: [
      ...Array.from({ length: Math.ceil(lasts / EVERY) }, (_, i) => i * EVERY),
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
        return Promise.all(asked.map(({ name, times }) => waysOf(name, times)));
      },
      {
        module: moduleUrl("scripts/series/episodes/ep3/film/ways-of-shot.ts"),
        asked,
      },
    ),
  ),
);
// (Nobody is staged in scenery.)
const shots = asked.flatMap(({ name }, i) =>
  told[i].length ? [{ shot: name, frames: told[i] }] : [],
);
const found = wrongWays(WAYS, shots, LATER);
for (const { shot, who, what } of found)
  console.log(`WRONG ${shot}: ${who} ${what}`);
console.log(`${shots.length} shots, ${found.length} ways wrong`);
if (found.length) process.exitCode = 1;
