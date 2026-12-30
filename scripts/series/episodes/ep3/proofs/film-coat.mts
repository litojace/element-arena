/**
 * Films Pyranda's raincoat as it moves (coat-page.ts), without sound:
 *   npx tsx scripts/series/episodes/ep3/proofs/film-coat.mts <folder> sits|crawls [frames a second] [bare]
 */
import { filmFrames } from "../../../film-frames";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import type { Move, openCoat } from "./coat-page";

const [folder, move, fps = "30", bare] = process.argv.slice(2);
if (!folder || (move !== "sits" && move !== "crawls"))
  throw new Error(`Say a folder, and sits or crawls, not "${move}"`);
type Opened = { coat: Awaited<ReturnType<typeof openCoat>> };
await withServer(() =>
  withFilmPage(async (page) => {
    const seconds = await page.evaluate(
      async ({ module, fonts, move, bare }) => {
        const { openCoat } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./coat-page");
        const coat = await openCoat(fonts, move, bare);
        (window as unknown as Opened).coat = coat;
        return coat.seconds;
      },
      {
        module: moduleUrl("scripts/series/episodes/ep3/proofs/coat-page.ts"),
        fonts: FONT_URLS,
        move: move as Move,
        bare: bare === "bare",
      },
    );
    await filmFrames({
      ...{ folder, name: "coat", seconds, fps: Number(fps) },
      frame: (t) =>
        page.evaluate((t) => (window as unknown as Opened).coat.frame(t), t),
    });
  }),
);
