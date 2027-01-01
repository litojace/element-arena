/** A shot frame by frame, asked of the film's own code in a page: what a check
 *  wants to know of each. */
import { FPS } from "../../../engine/scene";
import { againIfHung, inTime, tidied } from "../../../hung-pages";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage } from "../../../page";
import { secondsOf } from "../../../trembles";
import { labelOf } from "../plan/shots";
import type { TimedShot } from "../plan/timed";

export interface Asks<Told> {
  /** Its file in this folder, and the function in it: from the fonts, the
   *  shot's number and some of its seconds to what it tells of each. */
  module: string;
  asks: string;
  /** So many frames in one question. */
  atOnce: number;
  /** One frame of so many; all of them if not told. */
  every?: number;
  /** `page` counts the pages that hung before; a frame may come again. */
  each: (frame: number, told: Told, page: number) => void;
}
/** Where one page hung a new one goes on, from a little before. */
export function followFrames<Told>(
  { number, at, lasts }: TimedShot,
  { module, asks, atOnce, every = 1, each }: Asks<Told>,
) {
  const first = Math.ceil(at * FPS - 1e-6),
    count = Math.ceil((Math.ceil((at + lasts) * FPS - 1e-6) - first) / every);
  let from = 0,
    pages = 0;
  return againIfHung(`shot ${labelOf(number)}`, () =>
    withFilmPage(async (page) => {
      const own = pages++;
      from = Math.max(0, from - atOnce);
      for (; from < count; from += atOnce) {
        const times = Array.from(
          { length: Math.min(atOnce, count - from) },
          (_, i) => Math.max(0, secondsOf(first + (from + i) * every) - at),
        );
        const told = (await inTime(
          tidied(
            page,
            page.evaluate(
              async ({ module, asks, fonts, number, times }) =>
                (await import(/* @vite-ignore */ module))[asks](
                  fonts,
                  number,
                  times,
                ),
              {
                module: moduleUrl(`scripts/series/episodes/ep2/film/${module}`),
                ...{ asks, fonts: FONT_URLS, number, times },
              },
            ),
          ),
          `frame ${from}`,
        )) as Told[];
        told.forEach((it, i) => each((from + i) * every, it, own));
      }
    }),
  );
}
