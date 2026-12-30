/** A shot of any film, opened in a page of its own (glance-page.ts). */
import { FONT_URLS } from "../open-film";
import { moduleUrl, type withFilmPage } from "../page";
import type { Glance, Opens } from "./glance-page";

export type FilmPage = Parameters<Parameters<typeof withFilmPage>[0]>[0];
export interface FilmShot {
  name: string;
  /** In seconds: of the film where it starts, and how long it is. */
  from: number;
  lasts: number;
  /** The module by its path in the repository. */
  opens: Opens;
}
const HERE = "scripts/series/continuity/glance-page.ts";

export async function openedIn(page: FilmPage, { opens }: FilmShot) {
  const its = moduleUrl(HERE);
  // (A page that dies never answers.)
  const dies = new Promise<never>((_, reject) =>
    page.on("crash", () => reject(new Error("its page crashed"))),
  );
  dies.catch(() => undefined);
  await Promise.race([
    dies,
    page.evaluate(
      async ({ its, fonts, opens }) => {
        const { openShot } = (await import(
          /* @vite-ignore */ its
        )) as typeof import("./glance-page");
        await openShot(fonts, opens);
      },
      {
        ...{ its, fonts: FONT_URLS },
        opens: { ...opens, module: moduleUrl(opens.module) },
      },
    ),
  ]);
  return {
    /** The frames at `times`, as JPEG data URLs. */
    frames: (times: readonly number[]): Promise<string[]> =>
      Promise.race([
        dies,
        page.evaluate(
          async ({ its, times }) => {
            const { framesAt } = (await import(
              /* @vite-ignore */ its
            )) as typeof import("./glance-page");
            return framesAt(times);
          },
          { its, times },
        ),
      ]),
    glances: (
      times: readonly number[],
      look: { wide: number; high: number },
    ): Promise<Glance[]> =>
      Promise.race([
        dies,
        page.evaluate(
          async ({ its, times, look }) => {
            const { glancesAt } = (await import(
              /* @vite-ignore */ its
            )) as typeof import("./glance-page");
            return glancesAt(times, look);
          },
          { its, times, look },
        ),
      ]),
  };
}
