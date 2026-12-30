/**
 * Lists whoever goes sideways while it faces us or away, in every moving shot:
 *   npx tsx scripts/series/episodes/ep3/clips/check-ways.mts
 * One who walks, runs or climbs is seen from the side. Being thrown, pulled or
 * hopping on the spot are reasons: a person decides, this only lists.
 */
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { orItDies } from "../../../or-it-dies";

const found = await withServer(() =>
  withFilmPage((page) =>
    orItDies(
      page,
      "check-ways",
      page.evaluate(async (module) => {
        const { whoGoesSideways } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./ways-page");
        return whoGoesSideways();
      }, moduleUrl("scripts/series/episodes/ep3/clips/ways-page.ts")),
    ),
  ),
);
for (const { shot, who, facing, from, until, far } of found)
  console.log(
    `shot ${shot}: ${who} faces ${facing} and goes ${far.toFixed(2)} sideways, ${from.toFixed(2)}-${until.toFixed(2)} s`,
  );
console.log(`${found.length} to look at`);
