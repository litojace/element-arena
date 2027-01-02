/**
 * Whose eyes have no stars, by shot, name and picture, against the moments that
 * are meant so (plan/starless.ts):
 *   npx tsx scripts/series/episodes/ep3/film/check-stars.mts [scene]...
 * All scenes if none is named. It asks the film's code for every picture, and
 * draws none: what a drawing forgets by itself, only a look shows.
 */
import { FPS } from "../../../engine/scene";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { scenes, theScene } from "../plan/scenes";
import { STARLESS } from "../plan/starless";
import { darkEyes } from "./stars";

const numbers = process.argv.slice(2).map(Number);
const asked = (numbers.length ? numbers.map((n) => theScene(n)) : scenes())
  .flatMap(({ shots }) => shots)
  .map(({ name, lasts }) => ({
    name,
    times: Array.from({ length: Math.round(lasts * FPS) }, (_, i) => i / FPS),
  }));
const told = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(
      async ({ module, asked }) => {
        const { drawnAt } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./drawn-at");
        return Promise.all(
          asked.map(async ({ name, times }) => ({
            shot: name,
            starless: (await drawnAt(name, times)).map(({ actors }) =>
              actors.flatMap(({ id, plain }) => (plain ? [id] : [])),
            ),
          })),
        );
      },
      {
        module: moduleUrl("scripts/series/episodes/ep3/film/drawn-at.ts"),
        asked,
      },
    ),
  ),
);
const found = darkEyes(told, STARLESS),
  wrong = found.filter(({ why }) => !why);
for (const { shot, who, from, to, why } of found)
  console.log(
    `${why ? "meant" : "WRONG"} ${shot}: ${who} has no stars in pictures ${from} to ${to}${why ? ` (${why})` : ""}`,
  );
console.log(`${told.length} shots, ${wrong.length} starless by mistake`);
if (wrong.length) process.exitCode = 1;
