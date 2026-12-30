/**
 * Looks at moments of the film without recording it:
 *   npx tsx scripts/series/stills.mts <folder> [--construction] [--ends] [--bare-necks] <when> [<when> …]
 * With `--construction`, how each figure is built is drawn over it; with
 * `--ends`, the ends nobody may see are marked (engine/hidden-ends.ts); with
 * `--bare-necks` nobody wears a scarf, a hood or a collar, so the root of each
 * arm can be looked at.
 * A `when` is a second of the film, or a scene's own: `first-knock@11.2`.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

const CONSTRUCTION = "--construction",
  ENDS = "--ends",
  BARE_NECKS = "--bare-necks",
  ASKS: readonly string[] = [CONSTRUCTION, ENDS, BARE_NECKS];
const [folder, ...times] = process.argv
  .slice(2)
  .filter((it) => !ASKS.includes(it));
if (!folder || !times.length)
  throw new Error("Say a folder and the seconds to look at");
/** That moment in the film's seconds. */
function secondOf(when: string) {
  const [scene, own] = when.split("@");
  if (own === undefined) return Number(when);
  const at = Number(own);
  const part = EPISODE_1.parts.find(
    (p) => p.scene.name === `ep1-${scene}` && at >= p.from && at < p.to,
  );
  if (!part) throw new Error(`The film never shows "${when}"`);
  return part.start - part.from + at;
}
mkdirSync(folder, { recursive: true });
await withServer(() =>
  withFilmPage(async (page) => {
    const film = await openFilm(page);
    if (process.argv.includes(CONSTRUCTION)) await film.showConstruction();
    if (process.argv.includes(ENDS)) await film.showEnds();
    if (process.argv.includes(BARE_NECKS)) await film.bareNecks();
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
