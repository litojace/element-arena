/**
 * Looks at moments of the film without recording it:
 *   npx tsx scripts/series/stills.mts <folder> <when> [<when> …]
 * A `when` is a second of the film, or a scene's own: `first-knock@11.2`.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

const [folder, ...times] = process.argv.slice(2);
if (!folder || !times.length)
  throw new Error("Say a folder and the seconds to look at");
/** That moment in the film's seconds. */
function secondOf(when: string) {
  const [scene, own] = when.split("@");
  if (own === undefined) return Number(when);
  const part = EPISODE_1.parts.find((p) => p.scene.name === `ep1-${scene}`);
  if (!part) throw new Error(`No scene is called "${scene}"`);
  return part.start - part.from + Number(own);
}
mkdirSync(folder, { recursive: true });
await withServer(() =>
  withFilmPage(async (page) => {
    const film = await openFilm(page);
    for (const time of times)
      writeFileSync(
        join(
          folder,
          `${secondOf(time).toFixed(2).padStart(6, "0")}-${time}.png`,
        ),
        await film.frame(secondOf(time), "image/png"),
      );
  }),
);
