/** What the film stages at the first and the last frame of its shots, asked of
 *  its own code in a page (drawn-at.ts). */
import type { FilmedShot } from "../../../continuity/holes";
import { viewThrough } from "../../../continuity/lens-view";
import { FPS } from "../../../engine/scene";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import type { DrawnAt } from "./drawn-at";
import { stagedIn } from "./staged";

export interface ReadShot extends FilmedShot {
  /** The camera at both. */
  lenses: readonly DrawnAt["lens"][];
}
const PLACE = "the kitchen";

/** By their numbers, both included. A shot outside the kitchen lets time pass,
 *  so it parts what is before it from what is after. */
export async function readStaged(from: number, to: number) {
  const asked = timedShots().filter(
    ({ number }) => number >= from && number <= to,
  );
  const frames = await withServer(() =>
    withFilmPage((page) =>
      page.evaluate(
        async ({ module, asked }) => {
          const { drawnAt } = (await import(
            /* @vite-ignore */ module
          )) as typeof import("./drawn-at");
          return asked.map(({ number, last }) => drawnAt(number, [0, last]));
        },
        {
          module: moduleUrl("scripts/series/episodes/ep2/film/drawn-at.ts"),
          asked: asked.map(({ number, lasts }) => ({
            ...{ number, last: lasts - 1 / FPS },
          })),
        },
      ),
    ),
  );
  const stretches: ReadShot[][] = [[]];
  for (const [i, { number, at, lasts }] of asked.entries()) {
    const [start, end] = frames[i];
    if (!start) {
      stretches.push([]);
      continue;
    }
    stretches.at(-1)!.push({
      ...{ shot: labelOf(number), from: at, to: at + lasts },
      ...{ start: stagedIn(start), end: stagedIn(end) },
      views: {
        start: viewThrough(start.lens, PLACE),
        end: viewThrough(end.lens, PLACE),
      },
      lenses: [start.lens, end.lens],
    });
  }
  if (!stretches.flat().length)
    throw new Error(`No shot of the kitchen from ${from} to ${to}`);
  return stretches;
}
