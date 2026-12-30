/**
 * The first and the last frame of each shot of episode 2 (paint-ends.ts):
 *   npx tsx scripts/series/episodes/ep2/film/picture-ends.mts <folder> [shot…]
 * All shots if none is named.
 */
import { paintEnds } from "../../../continuity/paint-ends";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl } from "../../../page";
import { labelOf, numberFrom } from "../plan/shots";
import { theShot, timedShots } from "../plan/timed";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
const all = timedShots(),
  shots = asked.length ? asked.map((it) => theShot(numberFrom(it), all)) : all;
await paintEnds(
  folder,
  shots.map(({ number, lasts }) => ({ name: labelOf(number), number, lasts })),
  (page, { number }, times) =>
    page.evaluate(
      async ({ module, fonts, number, times }) => {
        const { openShot } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./film-page");
        const shot = await openShot(fonts, number);
        return times.map((t) => shot.frame(t).url);
      },
      {
        module: moduleUrl("scripts/series/episodes/ep2/film/film-page.ts"),
        ...{ fonts: FONT_URLS, number, times },
      },
    ),
);
