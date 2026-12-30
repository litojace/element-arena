/** What the film stages at the first and the last frame of its shots, asked of
 *  its own code in a page (drawn-at.ts). */
import { framesOf, type ByFrame } from "../../../continuity/by-frame";
import { viewThrough } from "../../../continuity/lens-view";
import type { MappedShot } from "../../../continuity/maps/ground";
import { FPS } from "../../../engine/scene";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { CUT_SHOTS } from "../plan/cut";
import { stagedIn } from "./staged";

/** After these it is another hour, so nothing has to go on. */
const TIME_PASSES = new Set(["2", "47b"]);
const PLACE = "the roof";

/** What each shot stages at the seconds of it that `momentsOf` names. */
const drawnIn = (momentsOf: (lasts: number) => readonly number[]) =>
  withServer(() =>
    withFilmPage((page) =>
      page.evaluate(
        async ({ module, asked }) => {
          const { drawnAt } = (await import(
            /* @vite-ignore */ module
          )) as typeof import("./drawn-at");
          return Promise.all(
            asked.map(({ name, times }) => drawnAt(name, times)),
          );
        },
        {
          module: moduleUrl("scripts/series/episodes/ep3/film/drawn-at.ts"),
          asked: CUT_SHOTS.map(({ name, lasts }) => ({
            ...{ name, times: momentsOf(lasts) },
          })),
        },
      ),
    ),
  );
/** Every frame of every shot. */
export async function readFrames(): Promise<ByFrame[]> {
  const frames = await drawnIn(framesOf);
  return CUT_SHOTS.map(({ name }, i) => ({
    shot: name,
    frames: frames[i].map((it) => ({
      staged: stagedIn(it),
      view: viewThrough(it.lens, PLACE),
    })),
  }));
}
/** In stretches of time that goes on. */
export async function readStaged() {
  const frames = await drawnIn((lasts) => [0, lasts - 1 / FPS]);
  const stretches: MappedShot[][] = [[]];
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
