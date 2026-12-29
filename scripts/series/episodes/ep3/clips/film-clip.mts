/**
 * Films a shot that moves (clips/), without sound, at two thirds of its size:
 *   npx tsx scripts/series/episodes/ep3/clips/film-clip.mts <folder> <shot, or scenery's name> [frames a second]
 * Its frames stay in <folder>/shot-<shot>/; the clip is beside them. With fewer
 * frames than 30 a second it is a first look.
 */
import type { Page } from "playwright";
import { filmFrames } from "../../../film-frames";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import type { openMoving } from "./clip-page";

const [folder, shot, fps = "30"] = process.argv.slice(2);
if (!folder || !shot)
  throw new Error("Say a folder, and a shot's number or a scenery's name");
type Opened = { clip: Awaited<ReturnType<typeof openMoving>> };
const name = `shot-${shot}`;
/** A page that dies (no memory left) never answers: that is an error, not a wait. */
const orItDies = <T,>(page: Page, films: Promise<T>): Promise<T> =>
  Promise.race([
    films,
    new Promise<never>((_, fail) =>
      page.once("crash", () => fail(new Error(`${name}: its page crashed`))),
    ),
  ]);
const wrong = await withServer(() =>
  withFilmPage((page) => orItDies(page, films(page))),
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
    ...{ folder, name, seconds, fps: Number(fps) },
    frame: (t) =>
      page.evaluate((t) => (window as unknown as Opened).clip.frame(t), t),
  });
}
