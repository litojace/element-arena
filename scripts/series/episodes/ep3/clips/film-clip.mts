/**
 * Films a shot that moves (clips/), without sound, at two thirds of its size:
 *   npx tsx scripts/series/episodes/ep3/clips/film-clip.mts <folder> <shot, or scenery's name> [frames a second] [seconds] [from]
 * Its frames stay in <folder>/shot-<shot>/; the clip is beside them. With fewer
 * frames than 30 a second it is a first look; told how many seconds, it may go on past
 * its cut; and a first look may begin later in it, at `from`.
 */
import type { Page } from "playwright";
import { filmFrames } from "../../../film-frames";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import type { openMoving } from "./clip-page";
import { orItDies } from "./or-it-dies";

const [folder, shot, fps = "30", lasts, from = "0"] = process.argv.slice(2);
if (!folder || !shot)
  throw new Error("Say a folder, and a shot's number or a scenery's name");
type Opened = { clip: Awaited<ReturnType<typeof openMoving>> };
const name = `shot-${shot}`;
const wrong = await withServer(() =>
  withFilmPage((page) => orItDies(page, name, films(page))),
);
console.log(`${name}: ${wrong} wrong`);
if (wrong) process.exitCode = 1;

async function films(page: Page) {
  const seconds = await page.evaluate(
    async ({ module, fonts, shot }) => {
      const { openMoving } = (await import(
        /* @vite-ignore */ module
      )) as typeof import("./clip-page");
      (window as unknown as Opened).clip = await openMoving(fonts, shot);
      return (window as unknown as Opened).clip.seconds;
    },
    {
      module: moduleUrl("scripts/series/episodes/ep3/clips/clip-page.ts"),
      ...{ fonts: FONT_URLS, shot },
    },
  );
  return filmFrames({
    ...{ folder, name, fps: Number(fps) },
    seconds: (lasts ? Number(lasts) : seconds) - Number(from),
    frame: (t) =>
      page.evaluate(
        (t) => (window as unknown as Opened).clip.frame(t),
        t + Number(from),
      ),
  });
}
