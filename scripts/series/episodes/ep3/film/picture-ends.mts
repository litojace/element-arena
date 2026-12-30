/**
 * The first and the last frame of each shot of episode 3 (paint-ends.ts):
 *   npx tsx scripts/series/episodes/ep3/film/picture-ends.mts <folder> [shot…]
 * All shots if none is named.
 */
import { paintEnds } from "../../../continuity/paint-ends";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl } from "../../../page";
import { CUT_SHOTS, cutShot, filmedAs } from "../plan/cut";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
await paintEnds(
  folder,
  asked.length ? asked.map(cutShot) : CUT_SHOTS,
  (page, { name }, times) =>
    page.evaluate(
      async ({ module, fonts, shot, times }) => {
        const { openMoving } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("../clips/clip-page");
        const clip = await openMoving(fonts, shot);
        return times.map((t) => clip.frame(t).url);
      },
      {
        module: moduleUrl("scripts/series/episodes/ep3/clips/clip-page.ts"),
        ...{ fonts: FONT_URLS, shot: filmedAs(name), times },
      },
    ),
);
