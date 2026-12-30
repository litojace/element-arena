/**
 * Films the tails of episode 2, of this episode as it was and as it is now,
 * one over the other (tails-page.ts), without sound:
 *   npx tsx scripts/series/episodes/ep3/proofs/film-tails.mts <folder> [frames a second]
 */
import { filmFrames } from "../../../film-frames";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import type { openTails } from "./tails-page";

const [folder, fps = "30"] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder");
type Opened = { tails: Awaited<ReturnType<typeof openTails>> };
await withServer(() =>
  withFilmPage(async (page) => {
    const seconds = await page.evaluate(
      async ({ module, fonts }) => {
        const { openTails } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./tails-page");
        const tails = await openTails(fonts);
        (window as unknown as Opened).tails = tails;
        return tails.seconds;
      },
      {
        module: moduleUrl("scripts/series/episodes/ep3/proofs/tails-page.ts"),
        fonts: FONT_URLS,
      },
    );
    await filmFrames({
      ...{ folder, name: "tails", seconds, fps: Number(fps) },
      frame: (t) =>
        page.evaluate((t) => (window as unknown as Opened).tails.frame(t), t),
    });
  }),
);
