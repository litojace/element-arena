/**
 * Films a shot that moves, without sound, at two thirds of its size: for each
 * episode's clips/film-clip.mts <folder> <shot> [frames a second]
 * Its frames stay in <folder>/shot-<shot>/; the clip is beside them. With fewer
 * frames than 30 a second it is a first look.
 */
import type { Page } from "playwright";
import type { FontUrls } from "./engine/fonts";
import { filmFrames, type FilmedFrame } from "./film-frames";
import { FONT_URLS } from "./open-film";
import { orItDies } from "./or-it-dies";
import { moduleUrl, withFilmPage, withServer } from "./page";

/** A shot opened in the page: its frames in their order. */
export interface Moving {
  seconds: number;
  frame(t: number): FilmedFrame;
}
/** What an episode's clips/clip-page.ts exports. */
export interface ClipPage {
  openMoving(fonts: FontUrls, shot: string): Promise<Moving>;
}
type Opened = { clip: Moving };

/** `clipPage` is that file, from the repository's root. */
export async function filmClip(clipPage: string) {
  const [folder, shot, fps = "30"] = process.argv.slice(2);
  if (!folder || !shot) throw new Error("Say a folder, and a shot's name");
  const name = `shot-${shot}`;
  async function films(page: Page) {
    const seconds = await page.evaluate(
      async ({ module, fonts, shot }) => {
        const { openMoving } = (await import(
          /* @vite-ignore */ module
        )) as ClipPage;
        (window as unknown as Opened).clip = await openMoving(fonts, shot);
        return (window as unknown as Opened).clip.seconds;
      },
      { module: moduleUrl(clipPage), ...{ fonts: FONT_URLS, shot } },
    );
    return filmFrames({
      ...{ folder, name, seconds, fps: Number(fps) },
      frame: (t) =>
        page.evaluate((t) => (window as unknown as Opened).clip.frame(t), t),
    });
  }
  const wrong = await withServer(() =>
    withFilmPage((page) => orItDies(page, name, films(page))),
  );
  console.log(`${name}: ${wrong} wrong`);
  if (wrong) process.exitCode = 1;
}
