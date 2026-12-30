/** What the film stages at the first and the last frame of its shots, asked of
 *  its own code in a page (drawn-at.ts). */
import type { FilmedShot } from "../../../continuity/holes";
import { viewThrough } from "../../../continuity/lens-view";
import { FPS } from "../../../engine/scene";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { CUT_SHOTS } from "../plan/cut";
import type { DrawnAt } from "./drawn-at";
import { stagedIn } from "./staged";

export interface ReadShot extends FilmedShot {
  /** The camera at both. */
  lenses: readonly DrawnAt["lens"][];
}
/** After these it is another hour, so nothing has to go on. */
const TIME_PASSES = new Set(["2", "47b"]);
const PLACE = "the roof";

/** In stretches of time that goes on. */
export async function readStaged() {
  const frames = await withServer(() =>
    withFilmPage((page) =>
      page.evaluate(
        async ({ module, asked }) => {
          const { drawnAt } = (await import(
            /* @vite-ignore */ module
          )) as typeof import("./drawn-at");
          return Promise.all(
            asked.map(({ name, last }) => drawnAt(name, [0, last])),
          );
        },
        {
          module: moduleUrl("scripts/series/episodes/ep3/film/drawn-at.ts"),
          asked: CUT_SHOTS.map(({ name, lasts }) => ({
            ...{ name, last: lasts - 1 / FPS },
          })),
        },
      ),
    ),
  );
  const stretches: ReadShot[][] = [[]];
  for (const [i, { name, at, lasts }] of CUT_SHOTS.entries()) {
    const [start, end] = frames[i];
    if (TIME_PASSES.has(name)) stretches.push([]);
    if (!start) continue;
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
  return stretches;
}
