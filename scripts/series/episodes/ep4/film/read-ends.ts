/** What the film stages at the first and the last frame of its shots, asked of
 *  its own code in a page (cuts/drawn-at.ts). */
import { viewThrough } from "../../../continuity/lens-view";
import type { MappedShot } from "../../../continuity/maps/ground";
import { FPS } from "../../../engine/scene";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { NEW_HOUR, PLACE, stagedIn } from "../cuts/read-stills";
import { CUT_SHOTS } from "../plan/cut";

/** In stretches of time that goes on. */
export async function readEnds() {
  const ends = await withServer(() =>
    withFilmPage((page) =>
      page.evaluate(
        async ({ module, asked }) => {
          const { drawnEnds } = (await import(
            /* @vite-ignore */ module
          )) as typeof import("../cuts/drawn-at");
          return Promise.all(
            asked.map(({ name, last }) => drawnEnds(name, last)),
          );
        },
        {
          module: moduleUrl("scripts/series/episodes/ep4/cuts/drawn-at.ts"),
          asked: CUT_SHOTS.map(({ name, lasts }) => ({
            ...{ name, last: lasts - 1 / FPS },
          })),
        },
      ),
    ),
  );
  const stretches: MappedShot[][] = [[]];
  for (const [i, { name, at, lasts }] of CUT_SHOTS.entries()) {
    if (NEW_HOUR.has(Number(name))) stretches.push([]);
    const both = ends[i];
    if (!both) continue;
    const [start, end] = both;
    stretches.at(-1)!.push({
      ...{ shot: name, from: at, to: at + lasts },
      ...{ start: stagedIn(start), end: stagedIn(end) },
      views: {
        start: viewThrough(start.lens, PLACE),
        end: viewThrough(end.lens, PLACE),
      },
      lenses: [start.lens, end.lens],
    });
  }
  return stretches.filter((it) => it.length);
}
