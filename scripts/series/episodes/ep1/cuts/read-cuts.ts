/** The first and the last frame of each of episode 1's shots, asked of the
 *  film itself (drawn-at.ts): who stands where, and the pictures. */
import type { FilmedShot } from "../../../continuity/holes";
import { FPS } from "../../../engine/scene";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { EPISODE_1 } from "../episode";
import { NEAR } from "./places";
import { stagedIn, viewOf } from "./staged";

export interface ReadCut extends FilmedShot {
  /** Its two pictures, as JPEGs. */
  pictures?: readonly [Buffer, Buffer];
}
type Page = Parameters<Parameters<typeof withFilmPage>[0]>[0];
interface Asked {
  from: number;
  to: number;
  /** The pictures too, so many pixels wide. */
  wide?: number;
}
const PAGES = 2;

/** Shots go by the film's tenth of a second they start at. */
export async function readCuts(wide?: number): Promise<ReadCut[]> {
  const { cuts = [], seconds } = EPISODE_1.script,
    froms = [...new Set(cuts)],
    read: ReadCut[] = [];
  await withServer(() =>
    Promise.all(
      Array.from({ length: PAGES }, (_, nth) =>
        withFilmPage(async (page) => {
          for (const [i, from] of froms.entries())
            if (i % PAGES === nth)
              read.push(
                await readShot(page, {
                  ...{ from, to: froms[i + 1] ?? seconds, wide },
                }),
              );
        }),
      ),
    ),
  );
  return read.sort((a, b) => a.from - b.from);
}
const jpeg = (url: string) => Buffer.from(url.split(",")[1], "base64");

async function readShot(page: Page, asked: Asked): Promise<ReadCut> {
  const { from, to, wide } = asked,
    [start, end] = await page.evaluate(
      async ({ module, fonts, times, wide }) => {
        const { drawnAt, pictureAt } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./drawn-at");
        const all = [];
        for (const t of times)
          all.push({
            marks: await drawnAt(fonts, t),
            picture: wide ? await pictureAt(fonts, t, wide) : undefined,
          });
        return all;
      },
      {
        module: moduleUrl("scripts/series/episodes/ep1/cuts/drawn-at.ts"),
        ...{ fonts: FONT_URLS, times: [from, to - 1 / FPS], wide },
      },
    );
  return {
    ...{ shot: clock(from), from, to },
    ...{ start: stagedIn(start.marks), end: stagedIn(end.marks) },
    views: { start: viewOf(start.marks), end: viewOf(end.marks) },
    alone: start.marks.camera.zoom >= NEAR,
    ...(start.picture && end.picture
      ? { pictures: [jpeg(start.picture), jpeg(end.picture)] as const }
      : {}),
  };
}
const clock = (t: number) =>
  `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
