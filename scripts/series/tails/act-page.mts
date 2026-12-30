/** Opens the acts in a page of the film's server, for track.mts and film.mts. */
import type { Page } from "playwright";
import { FONT_URLS } from "../open-film";
import { moduleUrl, withFilmPage, withServer } from "../page";
import type * as Plays from "./play-acts";

export type Acts = Awaited<ReturnType<typeof Plays.openActs>>;

export const withActs = <T,>(work: (page: Page) => Promise<T>) =>
  withServer(() =>
    withFilmPage(async (page) => {
      await page.evaluate(
        async ([module, fonts]) => {
          const { openActs } = (await import(
            /* @vite-ignore */ module
          )) as typeof Plays;
          (window as unknown as { acts: unknown }).acts = await openActs(fonts);
        },
        [moduleUrl("scripts/series/tails/play-acts.ts"), FONT_URLS] as const,
      );
      return work(page);
    }),
  );
/** The acts asked for, or all of them. */
export async function actsAsked(page: Page, asked: string[]) {
  const names = await page.evaluate(
    () => (window as unknown as { acts: Acts }).acts.names,
  );
  const unknown = asked.filter((it) => !names.some((name) => name === it));
  if (unknown.length)
    throw new Error(
      `No act ${unknown.join(", ")}; there are ${names.join(", ")}`,
    );
  return asked.length ? names.filter((it) => asked.includes(it)) : names;
}
