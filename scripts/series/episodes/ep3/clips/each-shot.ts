/** For the checks: asks a page about each shot of the film, one after the
 *  other, or only about those named after the command. */
import type { Page } from "playwright";
import type { FontUrls } from "../../../engine/fonts";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { CLIP_SHOTS } from "./clip-shots";
import { orItDies } from "./or-it-dies";

/** What a page tells of one shot. */
export type AsksShot<T> = (fonts: FontUrls, shot: number) => Promise<T>;

/** `asks` is the name of what `file`, beside this one, exports for it. */
export async function eachShot<T>(
  file: string,
  asks: string,
  tell: (shot: number, seen: T) => void,
) {
  const module = moduleUrl(`scripts/series/episodes/ep3/clips/${file}`),
    named = process.argv.slice(2).map(Number),
    ask = (page: Page, shot: number) =>
      page.evaluate(
        async ({ module, asks, fonts, shot }) =>
          (
            (await import(/* @vite-ignore */ module)) as Record<
              string,
              (fonts: unknown, shot: number) => Promise<unknown>
            >
          )[asks](fonts, shot),
        { module, asks, fonts: FONT_URLS, shot },
      ) as Promise<T>;
  await withServer(async () => {
    for (const shot of named.length ? named : CLIP_SHOTS)
      tell(
        shot,
        await withFilmPage((page) =>
          orItDies(page, `shot ${shot}`, ask(page, shot)),
        ),
      );
  });
}
