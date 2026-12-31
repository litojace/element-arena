/**
 * Films a raincoat as it moves (coat-page.ts), without sound:
 *   npx tsx scripts/series/episodes/ep3/proofs/film-coat.mts <folder> pyranda|voltkit|mossloth sits|crawls|runs|sits-to-us|behind [frames a second] [bare]
 */
import { filmFrames } from "../../../film-frames";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import type { openCoat } from "./coat-page";
import { isMove, isWearer } from "./coat-wearers";

const [folder, who, move, fps = "30", bare] = process.argv.slice(2);
if (!folder || !isWearer(who) || !isMove(move))
  throw new Error(`Say a folder, who and what, not "${who}" and "${move}"`);
type Opened = { coat: Awaited<ReturnType<typeof openCoat>> };
await withServer(() =>
  withFilmPage(async (page) => {
    const seconds = await page.evaluate(
      async ({ module, fonts, ...what }) => {
        const { openCoat } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./coat-page");
        const coat = await openCoat(fonts, what);
        (window as unknown as Opened).coat = coat;
        return coat.seconds;
      },
      {
        module: moduleUrl("scripts/series/episodes/ep3/proofs/coat-page.ts"),
        fonts: FONT_URLS,
        ...{ who, move, bare: bare === "bare" },
      },
    );
    await filmFrames({
      ...{ folder, name: "coat", seconds, fps: Number(fps) },
      frame: (t) =>
        page.evaluate((t) => (window as unknown as Opened).coat.frame(t), t),
    });
  }),
);
