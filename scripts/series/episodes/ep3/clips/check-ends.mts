/**
 * No arm that stops in sight, away from its body (cast/arm-ends.ts), and nobody
 * cut off at the edge of its sheet (cast/sheet-edge.ts), in the shots that move:
 *   npx tsx scripts/series/episodes/ep3/clips/check-ends.mts [shot…]
 * Looks four times a second; fails where one does.
 */
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { orItDies } from "./or-it-dies";

/** So many looks a second. */
const LOOKS = 4;
/** So many pages at once. */
const PAGES = 2;
const module = moduleUrl("scripts/series/episodes/ep3/clips/ends-page.ts");
type InPage = typeof import("./ends-page");

const endsIn = (shot: number) =>
  withFilmPage((page) =>
    orItDies(
      page,
      `shot ${shot}`,
      page.evaluate(
        async ({ module, fonts, shot, looks }) =>
          ((await import(/* @vite-ignore */ module)) as InPage).endsIn(
            fonts,
            shot,
            looks,
          ),
        { module, fonts: FONT_URLS, shot, looks: LOOKS },
      ),
    ),
  );
const [looks, wrong] = await withServer(async () => {
  const asked = process.argv.slice(2).map(Number),
    left = asked.length
      ? asked
      : await withFilmPage((page) =>
          page.evaluate(
            async (module) =>
              ((await import(/* @vite-ignore */ module)) as InPage).moving(),
            module,
          ),
        );
  let [looks, wrong] = [0, 0];
  await Promise.all(
    Array.from({ length: PAGES }, async () => {
      for (let shot = left.shift(); shot !== undefined; shot = left.shift())
        for (const { t, ends } of await endsIn(shot)) {
          looks++;
          wrong += ends.length;
          for (const end of ends)
            console.log(`WRONG shot ${shot}, ${t.toFixed(2)} s: ${end}`);
        }
    }),
  );
  return [looks, wrong];
});
console.log(
  `${looks} looks, ${wrong} arms that end in sight, or drawings cut off`,
);
if (!looks) throw new Error("No shot was looked at: the check saw nothing");
if (wrong) process.exitCode = 1;
