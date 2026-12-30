/**
 * Films Voltkit on Coilemur's upright tail (coil-page.ts), without sound:
 *   npx tsx scripts/series/episodes/ep3/proofs/film-hanging.mts <folder> [frames a second]
 */
import { filmFrames } from "../../../film-frames";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import type { openHanging } from "./coil-page";

const [folder, fps = "30"] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder");
type Opened = { hanging: Awaited<ReturnType<typeof openHanging>> };
await withServer(() =>
  withFilmPage(async (page) => {
    const seconds = await page.evaluate(
      async ({ module, fonts }) => {
        const { openHanging } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./coil-page");
        const hanging = await openHanging(fonts);
        (window as unknown as Opened).hanging = hanging;
        return hanging.seconds;
      },
      {
        module: moduleUrl("scripts/series/episodes/ep3/proofs/coil-page.ts"),
        fonts: FONT_URLS,
      },
    );
    await filmFrames({
      ...{ folder, name: "hanging", seconds, fps: Number(fps) },
      frame: (t) =>
        page.evaluate((t) => (window as unknown as Opened).hanging.frame(t), t),
    });
  }),
);
