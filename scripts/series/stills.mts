/**
 * Looks at moments of the film without recording it:
 *   npx tsx scripts/series/stills.mts <folder> <second> [<second> …]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

const [folder, ...times] = process.argv.slice(2);
if (!folder || !times.length)
  throw new Error("Say a folder and the seconds to look at");
mkdirSync(folder, { recursive: true });
await withServer(() =>
  withFilmPage(async (page) => {
    const film = await openFilm(page, "babble");
    for (const time of times)
      writeFileSync(
        join(folder, `${Number(time).toFixed(2).padStart(5, "0")}.png`),
        await film.frame(Number(time), "image/png"),
      );
  }),
);
