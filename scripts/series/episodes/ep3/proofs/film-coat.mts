/**
 * Films Pyranda's raincoat as it moves (coat-page.ts), without sound:
 *   npx tsx scripts/series/episodes/ep3/proofs/film-coat.mts <folder> [frames a second] [bare]
 */
import { filmFrames } from "../../../film-frames";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import type { openCoat } from "./coat-page";

const [folder, fps = "30", bare] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder");
type Opened = { coat: Awaited<ReturnType<typeof openCoat>> };
await withServer(() =>
  withFilmPage(async (page) => {
    const seconds = await page.evaluate(
      async ({ module, fonts, bare }) => {
        const { openCoat } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./coat-page");
        const coat = await openCoat(fonts, bare);
        (window as unknown as Opened).coat = coat;
        return coat.seconds;
      },
      {
        module: moduleUrl("scripts/series/episodes/ep3/proofs/coat-page.ts"),
        fonts: FONT_URLS,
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
