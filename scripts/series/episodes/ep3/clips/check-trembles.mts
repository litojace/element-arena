/**
 * Does any line of a figure tremble (check-trembles.mts of episode 1, for the
 * roof)? Every outline and bent arm in every frame of a shot:
 *   npx tsx scripts/series/episodes/ep3/clips/check-trembles.mts [shot…]
 * Seconds are the shot's own. Fails where a spot goes to and fro or jumps; one
 * that turns round or lets go in one frame is a reason: a person decides.
 */
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { spellsOf, spellTold } from "../../../spells";
import { orItDies } from "../../../or-it-dies";

const module = moduleUrl("scripts/series/episodes/ep3/clips/trembles-page.ts");
let [spots, wrong] = [0, 0];
await withServer(async () => {
  for (const shot of process.argv.slice(2).map(Number)) {
    const found = await withFilmPage((page) =>
      orItDies(
        page,
        `shot ${shot}`,
        page.evaluate(
          async ({ module, fonts, shot }) => {
            const { tremblesOf } = (await import(
              /* @vite-ignore */ module
            )) as typeof import("./trembles-page");
            return tremblesOf(fonts, shot);
          },
          { module, fonts: FONT_URLS, shot },
        ),
      ),
    );
    const spells = spellsOf(found.seen);
    for (const it of spells) console.log(`shot ${shot}: ${spellTold(it)}`);
    spots += found.spots;
    wrong += spells.length;
    console.log(`shot ${shot}: ${found.spots} spots, ${spells.length} wrong`);
  }
});
console.log(`${spots} spots followed, ${wrong} stretches to look at`);
if (!spots) throw new Error("No shot was named: nothing was followed");
if (wrong) process.exitCode = 1;
